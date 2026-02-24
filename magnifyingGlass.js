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
    this.particleOriginalColors = new Map(); // Track original colors of particles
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
      // If particle has left the magnifying glass, clean up its tracking
      const dx = particle.x - this.x;
      const dy = particle.y - this.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance > this.radius) {
        this.particleOriginalColors.delete(particle.id);
      }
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

    particle.touchedOtherElement = false;
    particle.touchedMagnifyingGlass = true;

    const sizeRatio = this.radius / 50;
    const scaledOffsetX = this.offsetX * sizeRatio;
    const scaledOffsetY = -this.offsetY * sizeRatio; 

    const focalX = this.x + scaledOffsetX;
    const focalY = this.y + scaledOffsetY;
    
    const dx = focalX - particle.x;
    const dy = focalY - particle.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    const dirX = dx / distance;
    const dirY = dy / distance;

    // Always redirect particle toward focal point
    particle.velocity.x = dirX * particle.speed;
    particle.velocity.y = dirY * particle.speed;

    // Store original color when particle first enters (if not already stored)
    if (!this.particleOriginalColors.has(particle.id)) {
      this.particleOriginalColors.set(particle.id, particle.color);
    }

    const threshold = 10; // Distance threshold to consider "at center"
    
    // Only process color conversion when particle reaches the focal point
    if (distance < threshold) {
      const timestamp = performance.now();
      const originalColor = this.particleOriginalColors.get(particle.id);

      if (originalColor === 'white' && !particle.isRefracted) {
        this.touchedColors = []; 
        const whiteColors = [
          '#FF0000', 
          '#FF7F00', 
          '#FFFF00', 
          '#00FF00', 
          '#0000FF', 
          '#4B0082', 
          '#8B00FF'  
        ];
        whiteColors.forEach(color => {
          this.touchedColors.push({ color: color, timestamp: timestamp });
        });
      } else {
        this.touchedColors.push({ color: originalColor, timestamp: timestamp });
      }

      const recentTime = timestamp - 200;
      this.touchedColors = this.touchedColors.filter(entry => entry.timestamp >= recentTime);

      const combinedColor = this.computeCombinedColor();

      const isWhiteLight = this.isWhiteLight(combinedColor);

      if (isWhiteLight && originalColor !== 'white') {
        this.particleCounter = (this.particleCounter + 1) % 7;
        if (this.particleCounter >= 1) {
          // Remove from tracking map before removing particle
          this.particleOriginalColors.delete(particle.id);
          return { remove: true };
        }
      }

      particle.color = combinedColor;
      
      // Set isRefracted to false if the particle becomes white
      if (this.isWhiteLight(combinedColor)) {
        particle.isRefracted = false;
      }
      
      // Update the stored color to the new combined color
      this.particleOriginalColors.set(particle.id, combinedColor);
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