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
    
    ctx.fillStyle = this.color;
    ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
    
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-this.width/2, -this.height/2, this.width, this.height);
    
    ctx.restore();
  }

  handleParticleCollision(particle) {
    // Get wavelength ranges for color regions
    const wavelengthRanges = {
      violet: { min: 380, max: 420 },
      purple: { min: 421, max: 440 },
      blue: { min: 441, max: 485 },
      lightBlue: { min: 486, max: 500 },
      cyan: { min: 501, max: 520 },
      green: { min: 521, max: 565 },
      yellow: { min: 566, max: 590 },
      orange: { min: 591, max: 620 },
      red: { min: 621, max: 750 }
    };

    // Get particle wavelength with special handling for violet/purple
    let particleWavelength = this.getParticleWavelength(particle.color);
  
    // Calculate base reflection probability
    let reflectionProb = Math.exp(-Math.abs(this.wavelength - particleWavelength) / 100);

    // Apply color-specific modifiers based on wall color
    if (this.wavelength >= wavelengthRanges.red.min) {
      // Red wall behavior remains unchanged
      if (particleWavelength >= 650) {
        let redBoost = 1 + ((this.wavelength - 650) / 50) * 0.5;
        reflectionProb *= redBoost;
      }
    } else if (this.wavelength <= wavelengthRanges.violet.max) {
      // Violet wall reflects more blue
      if (particleWavelength >= wavelengthRanges.blue.min && 
          particleWavelength <= wavelengthRanges.blue.max) {
        const proximity = 1 - Math.abs(this.wavelength - wavelengthRanges.violet.min) / 
                             (wavelengthRanges.violet.max - wavelengthRanges.violet.min);
        reflectionProb *= (1 + proximity * 0.5);
      }
    } else if (this.wavelength <= wavelengthRanges.purple.max) {
      // Purple wall reflects more red
      if (particleWavelength >= wavelengthRanges.red.min) {
        const proximity = 1 - Math.abs(this.wavelength - wavelengthRanges.purple.min) / 
                             (wavelengthRanges.purple.max - wavelengthRanges.purple.min);
        reflectionProb *= (1 + proximity * 0.5);
      }
    } else if (this.wavelength <= wavelengthRanges.lightBlue.max || 
               (this.wavelength >= wavelengthRanges.cyan.min && 
                this.wavelength <= wavelengthRanges.cyan.max)) {
      // Light blue/cyan wall reflects more green
      if (particleWavelength >= wavelengthRanges.green.min && 
          particleWavelength <= wavelengthRanges.green.max) {
        const proximity = 1 - Math.min(
          Math.abs(this.wavelength - wavelengthRanges.lightBlue.min),
          Math.abs(this.wavelength - wavelengthRanges.cyan.min)
        ) / (wavelengthRanges.cyan.max - wavelengthRanges.lightBlue.min);
        reflectionProb *= (1 + proximity * 0.6);
      }
    } else if (this.wavelength >= wavelengthRanges.green.min && 
               this.wavelength <= wavelengthRanges.green.max) {
      // Green wall reflects more green, less yellow
      if (particleWavelength >= wavelengthRanges.green.min && 
          particleWavelength <= wavelengthRanges.green.max) {
        const proximity = 1 - Math.abs(this.wavelength - wavelengthRanges.green.min) / 
                             (wavelengthRanges.green.max - wavelengthRanges.green.min);
        reflectionProb *= (1 + proximity * 0.8);
      } else if (particleWavelength >= wavelengthRanges.yellow.min && 
                 particleWavelength <= wavelengthRanges.yellow.max) {
        reflectionProb *= 0.4;
      }
    } else if (this.wavelength >= wavelengthRanges.yellow.min && 
               this.wavelength <= wavelengthRanges.yellow.max) {
      // Yellow wall reflects more yellow, less others
      if (particleWavelength >= wavelengthRanges.yellow.min && 
          particleWavelength <= wavelengthRanges.yellow.max) {
        const proximity = 1 - Math.abs(this.wavelength - wavelengthRanges.yellow.min) / 
                           (wavelengthRanges.yellow.max - wavelengthRanges.yellow.min);
        reflectionProb *= (1 + proximity * 0.7);
      } else if (particleWavelength <= wavelengthRanges.purple.max || 
                 particleWavelength >= wavelengthRanges.blue.min) {
        reflectionProb *= 0.3;
      } else {
        reflectionProb *= 0.7;
      }
    } else if (this.wavelength >= wavelengthRanges.orange.min && 
               this.wavelength <= wavelengthRanges.orange.max) {
      // Orange wall reflects less purple and green
      if (particleWavelength <= wavelengthRanges.purple.max || 
          (particleWavelength >= wavelengthRanges.green.min && 
           particleWavelength <= wavelengthRanges.green.max)) {
        const proximity = 1 - Math.abs(this.wavelength - wavelengthRanges.orange.min) / 
                             (wavelengthRanges.orange.max - wavelengthRanges.orange.min);
        reflectionProb *= (0.5 - proximity * 0.2);
      }
    }

    // Apply brightness effect as before
    if (this.brightness < 0.2) {
      const brightnessEffect = Math.pow(this.brightness / 0.2, 3);
      if (particleWavelength >= wavelengthRanges.yellow.min && 
          particleWavelength <= wavelengthRanges.yellow.max) {
        reflectionProb *= brightnessEffect * 0.3;
      } else {
        reflectionProb *= brightnessEffect * 0.7;
      }
    } else if (this.brightness > 0.8) {
      reflectionProb *= 0.85 + (this.brightness - 0.8);
    } else {
      reflectionProb *= 0.85 + (this.brightness * 0.15);
    }

    // Add small random variation
    const randomFactor = 0.1;
    const finalProb = reflectionProb * (1 + (Math.random() * 2 - 1) * randomFactor);

    return Math.random() < Math.min(finalProb, 0.95) ? 'reflect' : 'absorb';
  }

  getParticleWavelength(color) {
    const wavelengthMap = {
      '#FF0000': 700, // Red
      '#FF7F00': 620, // Orange
      '#FFFF00': 580, // Yellow
      '#00FF00': 530, // Green
      '#0000FF': 470, // Blue
      '#4B0082': 420, // Indigo
      '#8B00FF': 400, // Violet
      'white': 560    // White light
    };
    return wavelengthMap[color] || 560;
  }

  // Rest of ColoredWall class remains the same...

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