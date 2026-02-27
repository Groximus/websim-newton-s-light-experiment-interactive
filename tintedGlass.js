export class TintedGlass {
  constructor(x, y, width = 40, height = 200) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.angle = 360;
    this.color = '#FFFFFF';  // Default white
    this.attachedTo = null;
    // Opacity: 0 = fully transparent (current default behavior), 1 = fully opaque
    this.opacity = 0;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle * Math.PI / 180);
    
    // Draw glass
    ctx.beginPath();
    ctx.rect(-this.width/2, -this.height/2, this.width, this.height);
    
    // Create gradient with glass-like effect and use the current color.
    // Visual alpha reacts gently to opacity:
    //   opacity 0   -> alpha ~0.30 (current look)
    //   opacity 1.0 -> alpha ~0.45 (still far from fully opaque)
    const gradient = ctx.createLinearGradient(
      -this.width/2, 0,
      this.width/2, 0
    );
    const visualAlpha = 0.3 + this.opacity * 0.15;
    const baseColor = this.hexToRgba(this.color, visualAlpha);
    const highlightColor = this.hexToRgba(this.color, visualAlpha + 0.05);
    gradient.addColorStop(0, baseColor);
    gradient.addColorStop(0.5, highlightColor);
    gradient.addColorStop(1, baseColor);

    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw 'place for socket' if not hidden
    if (!window.hideConnections) {
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
      ctx.fill();
    }

    ctx.restore();
  }

  hexToRgba(hex, alpha) {
    const r = parseInt(hex.substr(1,2), 16);
    const g = parseInt(hex.substr(3,2), 16);
    const b = parseInt(hex.substr(5,2), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    
    const angle = -this.angle * Math.PI / 180;
    const rotatedX = dx * Math.cos(angle) - dy * Math.sin(angle);
    const rotatedY = dx * Math.sin(angle) + dy * Math.cos(angle);
    
    return (
      rotatedX >= -this.width/2 &&
      rotatedX <= this.width/2 &&
      rotatedY >= -this.height/2 &&
      rotatedY <= this.height/2
    );
  }

  checkCollision(particle) {
    return this.containsPoint(particle.x, particle.y);
  }

  handleParticleCollision(particle) {
    // White glass: pass everything unchanged, ignore opacity
    if (this.color === '#FFFFFF') {
      return 'transmit';
    }

    let basePassChance;

    // White particle through colored glass: base chance 1.0 before opacity
    if (particle.color === 'white' || particle.color === '#FFFFFF') {
      basePassChance = 1;
    } else {
      // For colored particles and colored glass, decide based on wavelength distance
      const glassWavelength = this.getWavelengthFromColor(this.color);
      const particleWavelength = (particle.wavelength !== undefined) ? particle.wavelength : this.getWavelengthFromColor(particle.color);

      // If we can't determine wavelengths, just let it pass before opacity
      if (glassWavelength === null || particleWavelength === null) {
        basePassChance = 1;
      } else {
        const maxDiff = 320; // ~range 400–720 nm
        const diff = Math.min(maxDiff, Math.abs(glassWavelength - particleWavelength));
        const similarity = 1 - diff / maxDiff;      // 1 when identical, ~0 for far apart
        // Make the curve steeper so only very close wavelengths pass often
        basePassChance = Math.pow(similarity, 3);   // stronger preference for very close colors
      }
    }

    // Apply opacity as an overall multiplier: 0 => unchanged, 1 => nothing passes
    // Make the first 20% minimal, next 50% moderate, last 30% strong
    let p = this.opacity; // [0,1]
    let effectiveOpacity;

    if (p <= 0.2) {
      // Make the very low range extremely weak: at 20% slider, only ~4% effective opacity
      effectiveOpacity = p * 0.2; // 0 -> 0.04 over [0,0.2]
    } else if (p <= 0.7) {
      // From 20%–70% slider, grow from 0.04 -> 0.30 effective opacity (still quite weak)
      const t = (p - 0.2) / 0.5; // 0..1 over [0.2,0.7]
      effectiveOpacity = 0.04 + t * 0.26;
    } else {
      // From 70%–100% slider, grow aggressively from 0.30 -> 1.0 effective opacity
      const t = (p - 0.7) / 0.3; // 0..1 over [0.7,1.0]
      effectiveOpacity = 0.30 + t * 0.70;
    }

    const opacityFactor = 1 - effectiveOpacity;
    const finalPassChance = basePassChance * opacityFactor;

    if (Math.random() < finalPassChance) {
      // Particle passes and is "painted" to the glass color
      particle.color = this.color;
      particle.wavelength = this.getWavelengthFromColor(this.color);
      particle.isRefracted = true;
      return 'transmit';
    } else {
      // Particle is absorbed
      return 'absorb';
    }
  }

  calculateColorSimilarity(rgb1, rgb2) {
    const distance = Math.sqrt(
      Math.pow(rgb1.r - rgb2.r, 2) +
      Math.pow(rgb1.g - rgb2.g, 2) +
      Math.pow(rgb1.b - rgb2.b, 2)
    );
    
    // Max possible distance is sqrt(3 * 255^2)
    const maxDistance = Math.sqrt(3 * 255 * 255);
    
    // Return a value between 0 and 1, where 1 is identical colors
    return 1 - (distance / maxDistance);
  }

  calculateTransmissionChance(similarity) {
    // Threshold below which transmission chance is 0
    const thresholdSimilarity = 0.3;
    
    if (similarity < thresholdSimilarity) {
      return 0; // No chance to transmit if colors are very different
    }
    
    // Scale the remaining similarity range (0.3 to 1.0) to (0 to 1)
    const scaledSimilarity = (similarity - thresholdSimilarity) / (1 - thresholdSimilarity);
    
    // Apply a curve to make transmission more likely for similar colors
    const chance = Math.pow(scaledSimilarity, 1.5);
    
    // Add a small random variation (±5%)
    const randomFactor = 0.05;
    const finalChance = chance * (1 + (Math.random() * 2 - 1) * randomFactor);
    
    // Ensure the result is between 0 and 1
    return Math.max(0, Math.min(1, finalChance));
  }

  hexToRgb(hex) {
    hex = hex.replace('#', '');
    
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    
    return { r, g, b };
  }

  getWavelengthFromColor(color) {
    // Normalize color string
    if (!color) return null;
    const c = color.toLowerCase();

    // Map our known spectrum colors to approximate wavelengths (nm)
    const map = {
      '#ff0000': 700, // Red
      '#ff7f00': 620, // Orange
      '#ffff00': 580, // Yellow
      '#00ff00': 530, // Green
      '#00ffff': 490, // Cyan
      '#0000ff': 470, // Blue
      '#4b0082': 420, // Indigo
      '#8b00ff': 400, // Violet
      '#ffffff': 550, // White treated as mid-spectrum
      'white': 550
    };

    if (map[c] !== undefined) {
      return map[c];
    }

    // Fallback: approximate from RGB brightness weighting
    const { r, g, b } = this.hexToRgb(color);
    const sum = r + g + b || 1;
    const rRatio = r / sum;
    const gRatio = g / sum;
    const bRatio = b / sum;

    // Rough interpolation: blend between red (700), green (530), blue (470)
    const approx =
      rRatio * 700 +
      gRatio * 530 +
      bRatio * 470;

    return approx;
  }
}