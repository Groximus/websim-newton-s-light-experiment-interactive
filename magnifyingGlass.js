export class MagnifyingGlass {
  constructor(x, y, radius = 50) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0;
    this.touchedColors = []; 
    this.particleCounter = 0; 
    this.offsetX = 0;  
    this.offsetY = 0;
    this.controlsVisible = false; 
    this.attachedTo = null;  
    this.combineColor = true; // when false, only redirect light without combining/changing colors
    this.speedMultiplier = 1.0; // multiplies speed of redirected particles
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    // Draw outer circle
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw glass effect
    const gradient = ctx.createRadialGradient(0, 0, this.radius * 0.3, 0, 0, this.radius);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw focal point if controls are visible
    if (this.controlsVisible) {
      const sizeRatio = this.radius / 50;
      const scaledOffsetX = this.offsetX * sizeRatio;
      const scaledOffsetY = -this.offsetY * sizeRatio; 

      ctx.save();
      ctx.translate(scaledOffsetX, scaledOffsetY);

      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.fill();

      ctx.restore();
    }

    // Draw 'place for socket' if not hidden
    if (!window.hideConnections) {
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 0, 0, 0.5)'; 
      ctx.fill();
    }

    ctx.restore();
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }

  checkCollision(particle) {
    if (particle.touchedMagnifyingGlass && !particle.touchedOtherElement) {
      return false;
    }

    const dx = particle.x - this.x;
    const dy = particle.y - this.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    return distance <= this.radius;
  }

  handleParticle(particle) {
    if (particle.touchedMagnifyingGlass && !particle.touchedOtherElement) {
      return { remove: false };
    }

    // Remember if this particle has touched another element since last time
    const hadOtherElement = particle.touchedOtherElement;

    // Reset for the new interaction with this magnifying glass
    particle.touchedOtherElement = false;
    particle.touchedMagnifyingGlass = true;

    const sizeRatio = this.radius / 50;
    const localOffsetX = this.offsetX * sizeRatio;
    const localOffsetY = -this.offsetY * sizeRatio;

    // Rotate local offset by the magnifying glass angle to get world-space focus point
    const angleRad = (this.angle * Math.PI) / 180;
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);
    const focusX = this.x + (localOffsetX * cos - localOffsetY * sin);
    const focusY = this.y + (localOffsetX * sin + localOffsetY * cos);

    const dx = focusX - particle.x;
    const dy = focusY - particle.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // Prevent division by zero if particle is exactly on the focus point
    if (distance <= 0) {
      return { remove: false };
    }

    const dirX = dx / distance;
    const dirY = dy / distance;

    // Apply speed multiplier to redirected particle
    particle.lastMagnifierMultiplier *= (this.speedMultiplier || 1.0);
    const newSpeed = particle.speed * (this.speedMultiplier || 1.0);
    particle.speed = newSpeed;
    particle.velocity.x = dirX * newSpeed;
    particle.velocity.y = dirY * newSpeed;

    // If Combine Color is disabled, skip all color combination logic
    if (!this.combineColor) {
      return { remove: false };
    }

    const timestamp = performance.now();
    const previousColor = particle.color;

    // When gathering colors, ignore particles that were recolored by this magnifier
    // more than 1 ms ago, so they don't feed back indefinitely – unless they have
    // since interacted with another element (mirror, wall, prism, tinted glass, etc.).
    const isOldMagnifierColor =
      particle.wasTransformedByMagnifier &&
      timestamp - particle.lastMagnifierTransformTime > 1 &&
      !hadOtherElement;

    if (!isOldMagnifierColor) {
      if (particle.color === 'white' && !particle.isRefracted) {
        this.touchedColors = []; 
        const whiteColors = [
          '#FF0000', 
          '#FF7F00', 
          '#FFFF00', 
          '#00FF00', 
          '#00FFFF',
          '#0000FF', 
          '#4B0082', 
          '#8B00FF'  
        ];
        whiteColors.forEach(color => {
          this.touchedColors.push({ color: color, timestamp: timestamp });
        });
      } else {
        this.touchedColors.push({ color: particle.color, timestamp: timestamp });
      }
    }

    const recentTime = timestamp - 200;
    this.touchedColors = this.touchedColors.filter(entry => entry.timestamp >= recentTime);

    const combinedColor = this.computeCombinedColor();

    const isWhiteLight = this.isWhiteLight(combinedColor);

    // Only apply density reduction to particles that haven't been transformed by a magnifier yet.
    // This prevents particles already shifted by gravitational fields from being repeatedly filtered out.
    if (isWhiteLight && particle.color !== 'white' && !particle.wasTransformedByMagnifier) {
      const cycleSize =
        (typeof window !== 'undefined' && window.enableInfrared) ? 9 : 8;
      this.particleCounter = (this.particleCounter + 1) % cycleSize;
      if (this.particleCounter >= 1) {
        return { remove: true };
      }
    }

    particle.color = combinedColor;
    
    // Only update wavelength if the color actually changed or it's a new interaction.
    // This allows gravitational shifts to accumulate naturally while inside the magnifying glass.
    if (combinedColor !== previousColor || particle.wavelength === undefined) {
      particle.wavelength = particle.getApproxWavelength(combinedColor);
    }
    
    // Set isRefracted to false if the particle becomes white
    if (this.isWhiteLight(combinedColor)) {
      particle.isRefracted = false;
    }

    // Mark particles as transformed by the magnifier to ensure persistence through combinations.
    if (combinedColor !== previousColor) {
      particle.wasTransformedByMagnifier = true;
      particle.lastMagnifierTransformTime = timestamp;
    } else if (isWhiteLight) {
      // Still ensure the transformation flag is active for white light logic
      particle.wasTransformedByMagnifier = true;
    }

    return { remove: false };
  }

  isWhiteLight(color) {
    const { r, g, b } = this.hexToRgb(color);
    const threshold = 240;
    return r >= threshold && g >= threshold && b >= threshold;
  }

  computeCombinedColor() {
    if (this.touchedColors.length === 0) {
      return 'white'; 
    }

    let totalR = 0;
    let totalG = 0;
    let totalB = 0;

    const uniqueColors = new Set();

    this.touchedColors.forEach(entry => {
      const { r, g, b } = this.hexToRgb(entry.color);
      uniqueColors.add(entry.color);
      
      totalR += r * 1.2;
      totalG += g * 1.2;
      totalB += b * 1.2;
    });

    const count = this.touchedColors.length;

    const rainbowColors = new Set([
      '#FF0000', 
      '#FF7F00', 
      '#FFFF00', 
      '#00FF00', 
      '#00FFFF',
      '#0000FF', 
      '#4B0082', 
      '#8B00FF'  
    ]);

    let hasAllRainbowColors = true;
    for (const color of rainbowColors) {
      if (!this.touchedColors.some(entry => this.normalizeColor(entry.color) === this.normalizeColor(color))) {
        hasAllRainbowColors = false;
        break;
      }
    }

    if (hasAllRainbowColors) {
      return '#FFFFFF'; 
    }

    let avgR = Math.min(255, Math.round((totalR / count) * 1.2));
    let avgG = Math.min(255, Math.round((totalG / count) * 1.2));
    let avgB = Math.min(255, Math.round((totalB / count) * 1.2));

    if (uniqueColors.size >= 3) {
      const boost = 1 + (uniqueColors.size - 3) * 0.15; 
      avgR = Math.min(255, Math.round(avgR * boost));
      avgG = Math.min(255, Math.round(avgG * boost));
      avgB = Math.min(255, Math.round(avgB * boost));
    }

    return this.rgbToHex(avgR, avgG, avgB);
  }

  normalizeColor(color) {
    const { r, g, b } = this.hexToRgb(color);
    return this.rgbToHex(r, g, b);
  }

  hexToRgb(hex) {
    hex = hex.replace('#', '');

    if (hex.length === 3) {
      hex = hex.split('').map(c => c + c).join('');
    }

    const bigint = parseInt(hex, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;

    return { r, g, b };
  }

  rgbToHex(r, g, b) {
    return (
      '#' +
      this.componentToHex(r) +
      this.componentToHex(g) +
      this.componentToHex(b)
    );
  }

  componentToHex(c) {
    const hex = c.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }

  reflectParticle(particle) {
    const dx = particle.x - (this.x + this.offsetX);
    const dy = particle.y - (this.y + this.offsetY);
    const distance = Math.sqrt(dx * dx + dy * dy);

    const nx = dx / distance;
    const ny = dy / distance;

    const vx = particle.velocity.x;
    const vy = particle.velocity.y;

    const dot = vx * nx + vy * ny;

    particle.velocity.x = vx - 2 * dot * nx;
    particle.velocity.y = vy - 2 * dot * ny;
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    return distance <= this.radius + 10;
  }
}