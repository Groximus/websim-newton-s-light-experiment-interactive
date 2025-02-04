export class Wall {
  constructor(x, y, width, height, angle = 0) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.angle = angle;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);
    ctx.fillStyle = 'darkgrey';
    ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
    ctx.restore();
  }

  checkCollision(particle) {
    // Transform particle position into wall's local coordinate system
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;

    const cos = Math.cos((-this.angle * Math.PI) / 180);
    const sin = Math.sin((-this.angle * Math.PI) / 180);

    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    // Check if particle is within wall boundaries
    return (
      localX >= -this.width / 2 &&
      localX <= this.width / 2 &&
      localY >= -this.height / 2 &&
      localY <= this.height / 2
    );
  }

  containsPoint(x, y) {
    // Transform point into wall's local coordinate system
    const dx = x - this.x;
    const dy = y - this.y;

    const cos = Math.cos((-this.angle * Math.PI) / 180);
    const sin = Math.sin((-this.angle * Math.PI) / 180);

    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    // Check if point is within wall boundaries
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
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    // Draw three segments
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

    ctx.restore();
  }

  checkCollision(particle) {
    // Transform particle position into wall's local coordinate system
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;

    const cos = Math.cos((-this.angle * Math.PI) / 180);
    const sin = Math.sin((-this.angle * Math.PI) / 180);

    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    // Check collision with each segment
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

    // Check if point is within any segment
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
    this.color = '#FF0000'; // Default red
    this.brightness = 1; // Default brightness (1.0 means 100%)
    this.wavelength = this.getWavelengthFromColor(this.color);
  }

  getWavelengthFromColor(color) {
    // Convert hex to RGB
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);

    // Calculate brightness (0-1) with adjusted gamma for more accurate perception
    this.brightness = Math.pow((r + g + b) / (255 * 3), 2.2);

    // More accurate wavelength calculation based on dominant color component
    if (r > g && r > b) { // Red dominant
      if (g > (0.7 * r)) { // Yellow-Orange region
        if (g > (0.9 * r)) { // More yellow
          return 570 - ((b / 255) * 20); // Range 550-570nm
        } else { // More orange
          return 600 - ((b / 255) * 30); // Range 570-600nm
        }
      }
      if (b > (0.7 * r)) { // Purple/Magenta region
        return 420 + ((g / 255) * 30); // Range 390-420nm for purple
      }
      return 700 - ((g + b) / (2 * 255)) * 70; // Pure red range 630-700nm
    } else if (g > r && g > b) { // Green dominant
      return 565 - ((r + b) / (2 * 255)) * 70; // Range 495-565nm
    } else if (b > r && b > g) { // Blue dominant
      if (r > (0.7 * b)) { // Purple-ish blue
        return 450 - ((g / 255) * 30); // Range 420-450nm
      }
      return 470 - ((r + g) / (2 * 255)) * 70; // Range 400-470nm
    } else if (r === g && g > b) { // Pure yellow
      return 570 - (b / 255) * 20; // Range 550-570nm
    } else if (r > b && b > g) { // Purple/Violet
      // Adjust purple/violet wavelength calculation
      const purpleIntensity = (r + b) / (2 * 255);
      return 380 + purpleIntensity * 40; // Range 380-420nm for purple/violet
    }
    return 560; // Default middle wavelength
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle * Math.PI / 180);
    
    // Adjust color based on brightness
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
    
    ctx.restore();
  }

  handleParticleCollision(particle) {
    // Map of particle colors to their wavelengths
    const wavelengthMap = {
      '#FF0000': 700,  // Red
      '#FF7F00': 620,  // Orange
      '#FFFF00': 580,  // Yellow
      '#00FF00': 530,  // Green
      '#0000FF': 470,  // Blue
      '#4B0082': 420,  // Indigo
      '#8B00FF': 400,  // Violet
      'white': 560     // White light
    };

    // Get particle wavelength
    let particleWavelength = wavelengthMap[particle.color] || 560;

    // Calculate base reflection probability based on wavelength difference
    let wavelengthDiff = Math.abs(this.wavelength - particleWavelength);
    let reflectionProb = Math.exp(-wavelengthDiff / 100);

    // Implement special adjustments according to previous instructions
    const adjustments = [
      {
        colorRanges: [{ min: 620, max: 750 }], // Red
        targetParticles: ['#FF0000'],
        boost: 0.5
      },
      {
        colorRanges: [{ min: 380, max: 450 }], // Violet and Purple
        targetParticles: ['#0000FF'],
        boost: 0.5
      },
      {
        colorRanges: [{ min: 450, max: 495 }], // Blue
        targetParticles: ['#0000FF'],
        boost: 0.5
      },
      {
        colorRanges: [{ min: 495, max: 520 }], // Light Blue and Cyan
        targetParticles: ['#00FF00'],
        boost: 0.5
      },
      {
        colorRanges: [{ min: 520, max: 565 }], // Green
        targetParticles: ['#00FF00'],
        boost: 0.9,
        reduceParticles: ['#FFFF00'],
        reduction: 0.7
      },
      {
        colorRanges: [{ min: 565, max: 590 }], // Yellow
        targetParticles: ['#FFFF00'],
        boost: 0.9,
        reduceParticles: ['#0000FF', '#8B00FF'],
        reduction: 0.5
      },
      {
        colorRanges: [{ min: 590, max: 620 }], // Orange
        reduceParticles: ['#8B00FF', '#00FF00'],
        reduction: 0.3
      }
    ];

    // Handle completely black wall
    const { r, g, b } = this.hexToRgb(this.color);
    if (r === 0 && g === 0 && b === 0) {
      return 'absorb';
    }

    // Calculate similarity to #FF00AE (magenta)
    const magenta = this.hexToRgb('#FF00AE');
    const magentaDistance = this.computeColorDistance({ r, g, b }, magenta);
    const maxMagentaDistance = Math.sqrt(3 * 255 * 255); // Maximum possible color distance
    const magentaSimilarity = 1 - (magentaDistance / maxMagentaDistance);

    // Boost red and purple reflection based on magenta similarity
    if (magentaSimilarity > 0.3) {
      if (particle.color === '#FF0000' || particle.color === '#8B00FF') {
        reflectionProb += magentaSimilarity * 0.7;
      }
    }

    for (let adj of adjustments) {
      for (let range of adj.colorRanges) {
        if (this.wavelength >= range.min && this.wavelength <= range.max) {
          // Calculate proximity to the center of the color range
          let rangeCenter = (range.min + range.max) / 2;
          let rangeHalfWidth = (range.max - range.min) / 2;
          let proximity = 1 - Math.abs(this.wavelength - rangeCenter) / rangeHalfWidth;
          proximity = Math.max(0, Math.min(1, proximity));

          // Boost reflection probability for target particles
          if (adj.targetParticles && adj.boost) {
            if (adj.targetParticles.includes(particle.color)) {
              reflectionProb += proximity * adj.boost * (1 - reflectionProb);
            }
          }

          // Reduce reflection probability for specified particles
          if (adj.reduceParticles && adj.reduction) {
            if (adj.reduceParticles.includes(particle.color)) {
              reflectionProb -= proximity * adj.reduction * reflectionProb;
            }
          }
        }
      }
    }

    // Compute color similarity between wall's color and particle's color
    const wallColorRgb = this.hexToRgb(this.color);
    const particleColorRgb = this.hexToRgb(particle.color);
    const colorDistance = this.computeColorDistance(wallColorRgb, particleColorRgb);
    const maxColorDistance = Math.sqrt(3 * 255 * 255);
    const colorSimilarity = 1 - (colorDistance / maxColorDistance);

    // Adjust reflection probability based on brightness
    const brightness = this.brightness;
    const darkness = 1 - brightness;

    // For similar colors, reduce reflection with darkness but less severely
    if (colorSimilarity >= 0.8) {
      reflectionProb *= 1 - (darkness * 0.7);
    } else {
      // For different colors, reduce reflection more severely with darkness
      reflectionProb *= 1 - (darkness * 0.9);
    }

    // Ensure reflectionProb is between 0 and 1
    reflectionProb = Math.max(0, Math.min(1, reflectionProb));

    // Add small random variation for natural behavior
    const randomFactor = 0.1;
    const finalProb = reflectionProb * (1 + (Math.random() * 2 - 1) * randomFactor);

    return Math.random() < finalProb ? 'reflect' : 'absorb';
  }

  hexToRgb(hex) {
    hex = hex.replace('#', '');

    // Handle shorthand hex colors (e.g., #FFF)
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