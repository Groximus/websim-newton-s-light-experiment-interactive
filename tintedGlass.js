export class TintedGlass {
  constructor(x, y, width = 40, height = 200) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.angle = 0;
    this.color = '#FFFFFF';  // Default white
    this.attachedTo = null;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle * Math.PI / 180);
    
    // Draw glass
    ctx.beginPath();
    ctx.rect(-this.width/2, -this.height/2, this.width, this.height);
    
    // Create gradient with glass-like effect and use the current color
    const gradient = ctx.createLinearGradient(
      -this.width/2, 0,
      this.width/2, 0
    );
    const baseColor = this.hexToRgba(this.color, 0.3);
    const highlightColor = this.hexToRgba(this.color, 0.4);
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
    // Skip particles that have already failed color check with this type of glass
    if (particle.failedColorChecks && particle.failedColorChecks.includes('tintedGlass')) {
      return 'absorb';
    }

    // If particle is fading, don't change its color and handle normally
    if (particle.isFading) {
      if (this.color === '#FFFFFF') {
        return 'transmit';
      }

      const particleRgb = this.hexToRgb(particle.color);
      const glassRgb = this.hexToRgb(this.color);
      const similarity = this.calculateColorSimilarity(particleRgb, glassRgb);
      const transmissionChance = this.calculateTransmissionChance(similarity);
      
      return Math.random() < transmissionChance ? 'transmit' : 'absorb';
    }

    if (particle.color === 'white' || particle.color === '#FFFFFF') {
      // White light gets colored, except when glass is also white
      if (this.color === '#FFFFFF') {
        // Don't change isRefracted status when both are white
        return 'transmit';
      } else {
        // Change color and mark as refracted
        particle.color = this.color;
        particle.isRefracted = true;
        return 'transmit';
      }
    } else if (this.color === '#FFFFFF') {
      // White glass lets all colors pass without changing them
      return 'transmit';
    } else {
      // Calculate color similarity
      const particleRgb = this.hexToRgb(particle.color);
      const glassRgb = this.hexToRgb(this.color);
      const similarity = this.calculateColorSimilarity(particleRgb, glassRgb);
      const transmissionChance = this.calculateTransmissionChance(similarity);
      
      if (Math.random() < transmissionChance) {
        // Particle passes through and takes on the glass color
        particle.color = this.color;
        return 'transmit';
      } else {
        // Mark the particle as failed for tinted glass checks
        if (!particle.failedColorChecks) {
          particle.failedColorChecks = [];
        }
        particle.failedColorChecks.push('tintedGlass');
        return 'absorb';
      }
    }
  }

  calculateColorSimilarity(rgb1, rgb2) {
    const distance = Math.sqrt(
      Math.pow(rgb1.r - rgb2.r, 2) +
      Math.pow(rgb1.g - rgb2.g, 2) +
      Math.pow(rgb1.b - rgb2.b, 2)
    );
    return 1 - (distance / (255 * Math.sqrt(3)));
  }

  calculateTransmissionChance(similarity) {
    const baseChance = 0.2;
    const transmissionChance = baseChance + (1 - baseChance) * Math.sqrt(similarity);
    const randomFactor = 0.1;
    const finalChance = transmissionChance * (1 + (Math.random() * 2 - 1) * randomFactor);
    return Math.max(0, Math.min(1, finalChance));
  }

  hexToRgb(hex) {
    hex = hex.replace('#', '');
    
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    
    return { r, g, b };
  }
}