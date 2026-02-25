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
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);

    this.brightness = Math.pow((r + g + b) / (255 * 3), 2.2);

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

  handleParticleCollision(particle) {
    const wallColorRgb = this.hexToRgb(this.color); 

    if (wallColorRgb.r === 0 && wallColorRgb.g === 0 && wallColorRgb.b === 0) {
      return 'absorb';
    }

    const magenta = this.hexToRgb('#FF00AE');
    const magentaDistance = this.computeColorDistance(wallColorRgb, magenta);
    const maxMagentaDistance = Math.sqrt(3 * 255 * 255); 
    const magentaSimilarity = 1 - (magentaDistance / maxMagentaDistance);

    const wavelengthMap = {
      '#FF0000': 700,  
      '#FF7F00': 620,  
      '#FFFF00': 580,  
      '#00FF00': 530,  
      '#0000FF': 470,  
      '#4B0082': 420,  
      '#8B00FF': 400,  
      'white': 560     
    };

    let particleWavelength = wavelengthMap[particle.color] || 560;

    let wavelengthDiff = Math.abs(this.wavelength - particleWavelength);

    // Make wavelength similarity much more important:
    // - very close wavelengths get a strong boost
    // - far wavelengths drop off more sharply
    const normDiff = wavelengthDiff / 80; // smaller divisor => steeper falloff
    let reflectionProb = Math.exp(-normDiff * normDiff); // Gaussian-style drop

    // Extra boost for near-perfect matches (within ~30 nm)
    if (wavelengthDiff < 30) {
      const closeFactor = 1 - (wavelengthDiff / 30); // 0..1
      reflectionProb += 0.3 * closeFactor * (1 - reflectionProb);
    }

    const adjustments = [
      {
        colorRanges: [{ min: 620, max: 750 }], 
        targetParticles: ['#FF0000'],
        boost: 0.5
      },
      {
        colorRanges: [{ min: 380, max: 450 }], 
        targetParticles: ['#0000FF'],
        boost: 0.5
      },
      {
        colorRanges: [{ min: 450, max: 495 }], 
        targetParticles: ['#0000FF'],
        boost: 0.5
      },
      {
        colorRanges: [{ min: 495, max: 520 }], 
        targetParticles: ['#00FF00'],
        boost: 0.5
      },
      {
        colorRanges: [{ min: 520, max: 565 }], 
        targetParticles: ['#00FF00'],
        boost: 0.9,
        reduceParticles: ['#FFFF00'],
        reduction: 0.7
      },
      {
        colorRanges: [{ min: 565, max: 590 }], 
        targetParticles: ['#FFFF00'],
        boost: 0.9,
        reduceParticles: ['#0000FF', '#8B00FF'],
        reduction: 0.5
      },
      {
        colorRanges: [{ min: 590, max: 620 }], 
        reduceParticles: ['#8B00FF', '#00FF00'],
        reduction: 0.3
      }
    ];

    if (magentaSimilarity > 0.3) {
      if (particle.color === '#FF0000' || particle.color === '#8B00FF') {
        reflectionProb += magentaSimilarity * 0.7;
      }
    }

    for (let adj of adjustments) {
      for (let range of adj.colorRanges) {
        if (this.wavelength >= range.min && this.wavelength <= range.max) {
          let rangeCenter = (range.min + range.max) / 2;
          let rangeHalfWidth = (range.max - range.min) / 2;
          let proximity = 1 - Math.abs(this.wavelength - rangeCenter) / rangeHalfWidth;
          proximity = Math.max(0, Math.min(1, proximity));

          if (adj.targetParticles && adj.boost) {
            if (adj.targetParticles.includes(particle.color)) {
              reflectionProb += proximity * adj.boost * (1 - reflectionProb);
            }
          }

          if (adj.reduceParticles && adj.reduction) {
            if (adj.reduceParticles.includes(particle.color)) {
              reflectionProb -= proximity * adj.reduction * reflectionProb;
            }
          }
        }
      }
    }

    const particleColorRgb = this.hexToRgb(particle.color);
    const colorDistance = this.computeColorDistance(wallColorRgb, particleColorRgb);
    const maxColorDistance = Math.sqrt(3 * 255 * 255);
    const colorSimilarity = 1 - (colorDistance / maxColorDistance);

    const brightness = this.brightness;
    const darkness = 1 - brightness;

    if (colorSimilarity >= 0.8) {
      reflectionProb *= 1 - (darkness * 0.7);
    } else {
      reflectionProb *= 1 - (darkness * 0.9);
    }

    // Ensure brightness directly scales reflection: 0% brightness => 0 reflection.
    reflectionProb *= brightness;

    reflectionProb = Math.max(0, Math.min(1, reflectionProb));

    const randomFactor = 0.1;
    const finalProb = reflectionProb * (1 + (Math.random() * 2 - 1) * randomFactor);

    return Math.random() < finalProb ? 'reflect' : 'absorb';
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