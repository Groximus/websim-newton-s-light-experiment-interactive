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
    this.wavelength = this.getWavelengthFromColor(this.color);
  }

  getWavelengthFromColor(color) {
    // Convert hex to RGB
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);

    // Calculate brightness (0-1)
    this.brightness = (r + g + b) / (255 * 3);

    // More accurate wavelength calculation based on dominant color component
    if (r > g && r > b) { // Red dominant
      if (g > (0.7 * r)) { // Yellow-Orange region
        if (g > (0.9 * r)) { // More yellow
          return 570 - ((b / 255) * 20); // Range 550-570nm
        } else { // More orange
          return 600 - ((b / 255) * 30); // Range 570-600nm
        }
      }
      return 700 - ((g + b) / (2 * 255)) * 70; // Pure red range 630-700nm
    } else if (g > r && g > b) { // Green dominant
      return 565 - ((r + b) / (2 * 255)) * 70; // Range 495-565nm
    } else if (b > r && b > g) { // Blue dominant
      return 470 - ((r + g) / (2 * 255)) * 70; // Range 400-470nm
    } else if (r === g && g > b) { // Pure yellow
      return 570 - (b / 255) * 20; // Range 550-570nm
    } else if (r > b && b > g) { // Purple/Violet
      return 400 + (g / 255) * 50; // Range 400-450nm
    }
    return 560; // Default middle wavelength
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle * Math.PI / 180);
    
    ctx.fillStyle = this.color;
    ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
    
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-this.width/2, -this.height/2, this.width, this.height);
    
    ctx.restore();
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

  handleParticleCollision(particle) {
    // Define wavelength map for particles
    const wavelengthMap = {
      '#FF0000': 700, // Red
      '#FF7F00': 620, // Orange
      '#FFFF00': 580, // Yellow
      '#00FF00': 530, // Green
      '#0000FF': 470, // Blue
      '#4B0082': 420, // Indigo
      '#8B00FF': 400, // Violet
      'white': 560    // White light (middle of spectrum)
    };

    // Get particle wavelength
    const particleWavelength = wavelengthMap[particle.color] || 560;

    // Calculate wavelength difference and normalize it
    const wavelengthDiff = Math.abs(this.wavelength - particleWavelength);
    
    // Use exponential decay function for smooth transition
    // Reduced decay factor makes the transition more gradual
    let reflectionProb = Math.exp(-wavelengthDiff / 50);

    // Adjust probability based on wall brightness with smoother curve
    const brightnessAdjustment = Math.pow(0.5 + (this.brightness * 0.5), 1.5); // Range ~0.35-1.0
    reflectionProb *= brightnessAdjustment;

    // Add small random variation for natural behavior
    const randomFactor = 0.15;
    const finalProb = reflectionProb * (1 + (Math.random() * 2 - 1) * randomFactor);

    // Progressive reflection/absorption based on brightness
    if (this.brightness > 0.9) { // Very bright/white walls
      // Smooth transition for very bright walls
      const brightBoost = 0.7 + (0.2 * (this.brightness - 0.9) / 0.1);
      return Math.random() < (brightBoost * finalProb) ? 'reflect' : 'absorb';
    }

    // Progressive absorption for dark walls
    if (this.brightness < 0.2) {
      // Exponential increase in absorption as brightness approaches 0
      const darknessFactor = Math.pow(1 - (this.brightness / 0.2), 2);
      return Math.random() < (0.95 * darknessFactor) ? 'absorb' : 'reflect';
    }

    // Smooth darkness penalty
    if (this.brightness < 0.4) {
      const darkPenalty = 0.3 + (0.7 * (this.brightness / 0.4));
      reflectionProb *= darkPenalty;
    }

    // Progressive wavelength threshold
    // Instead of hard cutoff, use smooth transition
    if (wavelengthDiff > 50) {
      const falloffFactor = Math.exp(-(wavelengthDiff - 50) / 30);
      reflectionProb *= falloffFactor;
    }

    // Determine interaction based on final probability
    return Math.random() < finalProb ? 'reflect' : 'absorb';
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