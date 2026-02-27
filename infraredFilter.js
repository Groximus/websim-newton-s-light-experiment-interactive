export class InfraredFilter {
  constructor(x, y, width = 40, height = 200) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.angle = 360;
    this.attachedTo = null;
    this.opacity = 0;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle * Math.PI / 180);
    
    ctx.beginPath();
    ctx.rect(-this.width/2, -this.height/2, this.width, this.height);
    
    // Create gradient with dark red tint for IR filter
    const gradient = ctx.createLinearGradient(
      -this.width/2, 0,
      this.width/2, 0
    );
    const visualAlpha = 0.3 + this.opacity * 0.15;
    const baseColor = this.hexToRgba('#440000', visualAlpha);
    const highlightColor = this.hexToRgba('#550000', visualAlpha + 0.05);
    gradient.addColorStop(0, baseColor);
    gradient.addColorStop(0.5, highlightColor);
    gradient.addColorStop(1, baseColor);

    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.strokeStyle = 'rgba(200, 100, 100, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();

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
    // Convert white particles to infrared
    if (particle.color === 'white' || particle.color === '#FFFFFF') {
      particle.color = '#000000'; // Infrared is represented as black
      particle.wavelength = 800;
      particle.isRefracted = true;
      return 'transmit';
    }

    const wavelength = (particle.wavelength !== undefined) ? particle.wavelength : this.getWavelengthFromColor(particle.color);
    
    if (wavelength === null) {
      return 'absorb';
    }

    let basePassChance;

    // Infrared (800nm): 100% pass
    if (wavelength >= 800) {
      basePassChance = 1;
    }
    // Red (700nm): passes a lot (90%)
    else if (wavelength >= 700) {
      basePassChance = 0.9;
    }
    // Orange (620nm): barely passes (20%)
    else if (wavelength >= 620) {
      basePassChance = 0.2;
    }
    // Yellow (580nm): minimal (5%)
    else if (wavelength >= 580) {
      basePassChance = 0.05;
    }
    // Below yellow: nothing passes
    else {
      basePassChance = 0;
    }

    // Apply opacity as an overall multiplier
    let p = this.opacity;
    let effectiveOpacity;

    if (p <= 0.2) {
      effectiveOpacity = p * 0.2;
    } else if (p <= 0.7) {
      const t = (p - 0.2) / 0.5;
      effectiveOpacity = 0.04 + t * 0.26;
    } else {
      const t = (p - 0.7) / 0.3;
      effectiveOpacity = 0.30 + t * 0.70;
    }

    const opacityFactor = 1 - effectiveOpacity;
    const finalPassChance = basePassChance * opacityFactor;

    if (Math.random() < finalPassChance) {
      return 'transmit';
    } else {
      return 'absorb';
    }
  }

  getWavelengthFromColor(color) {
    if (!color) return null;
    const c = color.toLowerCase();

    const map = {
      '#ff0000': 700,
      '#ff7f00': 620,
      '#ffff00': 580,
      '#00ff00': 530,
      '#00ffff': 490,
      '#0000ff': 470,
      '#4b0082': 420,
      '#8b00ff': 400,
      '#ffffff': 550,
      'white': 550,
      '#000000': 800,
      'black': 800
    };
    if (map[c] !== undefined) return map[c];

    const { r, g, b } = this.hexToRgb(color);
    const sum = r + g + b || 1;
    const rRatio = r / sum;
    const gRatio = g / sum;
    const bRatio = b / sum;
    return (
      rRatio * 700 +
      gRatio * 530 +
      bRatio * 470
    );
  }

  hexToRgb(hex) {
    hex = hex.replace('#', '');
    
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    
    return { r, g, b };
  }
}