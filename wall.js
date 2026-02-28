export class Wall {
  constructor(x, y, width, height, angle = 0) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.angle = angle;
    this.attachedTo = null; 
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);
    ctx.fillStyle = 'darkgrey';
    ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);

    // Draw 'place for socket' if not hidden
    if (!window.hideConnections) {
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 0, 0, 0.5)'; // Transparent red circle
      ctx.fill();
    }

    ctx.restore();
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }

  checkCollision(particle) {
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;

    const cos = Math.cos((-this.angle * Math.PI) / 180);
    const sin = Math.sin((-this.angle * Math.PI) / 180);

    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    return (
      localX >= -this.width / 2 &&
      localX <= this.width / 2 &&
      localY >= -this.height / 2 &&
      localY <= this.height / 2
    );
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;

    const cos = Math.cos((-this.angle * Math.PI) / 180);
    const sin = Math.sin((-this.angle * Math.PI) / 180);

    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    return (
      localX >= -this.width / 2 &&
      localX <= this.width / 2 &&
      localY >= -this.height / 2 &&
      localY <= this.height / 2
    );
  }
}

export class SegmentedWall {
  constructor(x, y, segmentWidth = 20, segmentHeight = 40, spacing = 30) {
    this.x = x;
    this.y = y;
    this.segmentWidth = segmentWidth;
    this.segmentHeight = segmentHeight;
    this.spacing = spacing;
    this.angle = 0;
    this.attachedTo = null; 
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    for (let i = -1; i <= 1; i++) {
      const yOffset = i * (this.segmentHeight + this.spacing);
      ctx.fillStyle = 'darkgrey';
      ctx.fillRect(
        -this.segmentWidth / 2,
        yOffset - this.segmentHeight / 2,
        this.segmentWidth,
        this.segmentHeight
      );
    }

    // Draw 'place for socket' if not hidden
    if (!window.hideConnections) {
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 0, 0, 0.5)'; // Transparent red circle
      ctx.fill();
    }

    ctx.restore();
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }

  checkCollision(particle) {
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;

    const cos = Math.cos((-this.angle * Math.PI) / 180);
    const sin = Math.sin((-this.angle * Math.PI) / 180);

    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    for (let i = -1; i <= 1; i++) {
      const yOffset = i * (this.segmentHeight + this.spacing);
      if (
        localX >= -this.segmentWidth / 2 &&
        localX <= this.segmentWidth / 2 &&
        localY >= yOffset - this.segmentHeight / 2 &&
        localY <= yOffset + this.segmentHeight / 2
      ) {
        return true;
      }
    }
    return false;
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;

    const cos = Math.cos((-this.angle * Math.PI) / 180);
    const sin = Math.sin((-this.angle * Math.PI) / 180);

    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    for (let i = -1; i <= 1; i++) {
      const yOffset = i * (this.segmentHeight + this.spacing);
      if (
        localX >= -this.segmentWidth / 2 &&
        localX <= this.segmentWidth / 2 &&
        localY >= yOffset - this.segmentHeight / 2 &&
        localY <= yOffset + this.segmentHeight / 2
      ) {
        return true;
      }
    }
    return false;
  }
}

export class ColoredWall {
  constructor(x, y, width = 40, height = 200) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.angle = 0;
    this.color = '#FF0000'; 
    this.brightness = 1; 
    this.wavelength = this.getWavelengthFromColor(this.color);
    this.attachedTo = null; 
  }

  getWavelengthFromColor(color) {
    // Check for exact color matches first
    const normalized = color.toUpperCase();
    if (normalized === '#00FFFF') return 490; // Cyan
    
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);

    // Do NOT modify brightness here; brightness is controlled solely by the "Brightness" stat

    // Cyan: high green and blue, low red
    if (g > 200 && b > 200 && r < 50) {
      return 490;
    }

    if (r > g && r > b) { 
      if (g > (0.7 * r)) { 
        if (g > (0.9 * r)) { 
          return 570 - ((b / 255) * 20); 
        } else { 
          return 600 - ((b / 255) * 30); 
        }
      }
      if (b > (0.7 * r)) { 
        return 420 + ((g / 255) * 30); 
      }
      return 700 - ((g + b) / (2 * 255)) * 70; 
    } else if (g > r && g > b) { 
      return 565 - ((r + b) / (2 * 255)) * 70; 
    } else if (b > r && b > g) { 
      if (r > (0.7 * b)) { 
        return 450 - ((g / 255) * 30); 
      }
      return 470 - ((r + g) / (2 * 255)) * 70; 
    } else if (r === g && g > b) { 
      return 570 - (b / 255) * 20; 
    } else if (r > b && b > g) { 
      const purpleIntensity = (r + b) / (2 * 255);
      return 380 + purpleIntensity * 40; 
    }
    return 560; 
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle * Math.PI / 180);
    
    const { r, g, b } = this.hexToRgb(this.color);
    const adjustedR = Math.round(r * this.brightness);
    const adjustedG = Math.round(g * this.brightness);
    const adjustedB = Math.round(b * this.brightness);
    const adjustedColor = this.rgbToHex(adjustedR, adjustedG, adjustedB);
    
    ctx.fillStyle = adjustedColor;
    ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
    
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-this.width/2, -this.height/2, this.width, this.height);
    
    // Draw 'place for socket' if not hidden
    if (!window.hideConnections) {
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 0, 0, 0.5)'; // Transparent red circle
      ctx.fill();
    }

    ctx.restore();
  }

  getSpectrumColors() {
    const colors = [
      { name: 'Red', hex: '#FF0000', wavelength: 700 },
      { name: 'Orange', hex: '#FF7F00', wavelength: 620 },
      { name: 'Yellow', hex: '#FFFF00', wavelength: 580 },
      { name: 'Green', hex: '#00FF00', wavelength: 530 },
      { name: 'Cyan', hex: '#00FFFF', wavelength: 490 },
      { name: 'Blue', hex: '#0000FF', wavelength: 470 },
      { name: 'Indigo', hex: '#4B0082', wavelength: 420 },
      { name: 'Violet', hex: '#8B00FF', wavelength: 400 }
    ];

    if (typeof window !== 'undefined' && window.enableInfrared) {
      colors.push({
        name: 'Infrared',
        hex: '#000000',
        wavelength: 800
      });
    }

    if (typeof window !== 'undefined' && window.enableUltraviolet) {
      colors.push({
        name: 'Ultraviolet',
        hex: '#000000',
        wavelength: 300
      });
    }

    return colors;
  }

  handleParticleCollision(particle) {
    // Import ColorParticle for decomposition offset tracking if needed
    // Note: ColorParticle is available via the particle instance anyway
    
    // Black wall absorbs everything
    const wallColorRgb = this.hexToRgb(this.color);
    if (wallColorRgb.r === 0 && wallColorRgb.g === 0 && wallColorRgb.b === 0) {
      return { action: 'absorb' };
    }

    // Check if this is white light that should be decomposed
    if ((particle.color === 'white' || particle.color === '#FFFFFF') && !particle.isRefracted) {
      return { action: 'decompose' };
    }

    // Map our known spectrum colors to fixed wavelengths
    const wavelengthMap = {
      '#FF0000': 700,  // Red
      '#FF7F00': 620,  // Orange
      '#FFFF00': 580,  // Yellow
      '#00FF00': 530,  // Green
      '#0000FF': 470,  // Blue
      '#4B0082': 420,  // Indigo
      '#8B00FF': 400,  // Violet
      '#000000': 800,  // Infrared
      'white':   560   // White as mid-spectrum
    };

    // Get particle wavelength; default to mid-spectrum if unknown
    const normalizedColor = String(particle.color || '').toUpperCase();
    let particleWavelength = wavelengthMap[normalizedColor];
    if (particleWavelength == null) {
      // Try lowercase key (for 'white')
      const lower = String(particle.color || '').toLowerCase();
      particleWavelength = wavelengthMap[lower] || 560;
    }

    // this.wavelength is assigned when the wall color is selected
    const wallWavelength = this.wavelength != null ? this.wavelength : 560;
    const diff = Math.abs(wallWavelength - particleWavelength);

    // Base reflection probability purely from wavelength distance:
    // - 100% when wavelengths match
    // - falls off sharply with distance (Gaussian-like)
    //   σ ~ 100nm makes red reflect green ~5%, blue ~0.4%, violet ~0.01% at max brightness
    const sigma = 100;
    let reflectionProb = Math.exp(-Math.pow(diff / sigma, 2));

    // Clamp to [0,1]
    reflectionProb = Math.max(0, Math.min(1, reflectionProb));

    // Brightness scales the overall reflectivity:
    // 0% brightness => 0% reflection; 100% brightness => full reflectionProb
    const brightness = this.brightness != null ? this.brightness : 1;
    reflectionProb *= brightness;

    // Small random variation to avoid perfectly deterministic behavior
    const randomFactor = 0.05;
    const finalProb = reflectionProb * (1 + (Math.random() * 2 - 1) * randomFactor);

    return { action: Math.random() < finalProb ? 'reflect' : 'absorb' };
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

  computeColorDistance(rgb1, rgb2) {
    const dr = rgb1.r - rgb2.r;
    const dg = rgb1.g - rgb2.g;
    const db = rgb1.b - rgb2.b;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }

  checkCollision(particle) {
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    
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
}