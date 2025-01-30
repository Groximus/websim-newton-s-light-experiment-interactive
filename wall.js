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
    // Define wavelength map for particles with adjusted violet/purple handling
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

    // Get particle wavelength with special handling for violet/purple
    let particleWavelength = wavelengthMap[particle.color] || 560;
    
    // Special handling for wavelengths close to red (700nm)
    if (this.wavelength >= 650) { // If wall color is in red region
      // Enhanced reflection probability for red particles
      if (particleWavelength >= 650) {
        // Boost reflection probability for red particles
        let redBoost = 1 + ((this.wavelength - 650) / 50) * 0.5; // Up to 50% boost for deep red
        let reflectionProb = Math.exp(-Math.abs(this.wavelength - particleWavelength) / 100);
        reflectionProb = Math.min(1, reflectionProb * redBoost);
        return Math.random() < 0.95 ? 'reflect' : 'absorb'; // 95% reflection for red
      }
    }
    
    // Special handling for violet/purple wavelength comparison
    let wavelengthDiff;
    if (particleWavelength <= 420 || this.wavelength <= 420) { // Violet/Purple region
      // Calculate both direct difference and "wrapped" difference through red
      const directDiff = Math.abs(this.wavelength - particleWavelength);
      const wrappedDiff = Math.abs((this.wavelength + 380) - particleWavelength);
      wavelengthDiff = Math.min(directDiff, wrappedDiff);
    } else {
      wavelengthDiff = Math.abs(this.wavelength - particleWavelength);
    }
    
    // Use exponential decay function with slower decay rate for more reflection
    let reflectionProb = Math.exp(-wavelengthDiff / 100); 

    // Apply progressive brightness adjustment with reduced effect
    let brightnessEffect;
    if (this.brightness < 0.2) {
      // Dark colors: significantly reduce reflection probability, especially for yellow
      brightnessEffect = Math.pow(this.brightness / 0.2, 3); // More aggressive drop for dark colors
      
      // Additional reduction for yellow wavelengths when color is dark
      if (particleWavelength >= 570 && particleWavelength <= 590) {
        brightnessEffect *= 0.3; // Reduce yellow reflection by 70% for dark colors
      } else {
        brightnessEffect *= 0.7; // Reduce other colors by 30% for dark colors
      }
    } else if (this.brightness > 0.8) {
      // Bright colors: maintain normal reflection
      brightnessEffect = 0.85 + (this.brightness - 0.8);
    } else {
      // Middle range: maintain normal reflection
      brightnessEffect = 0.85 + (this.brightness * 0.15);
    }

    // Apply brightness effect
    reflectionProb = (reflectionProb * 0.8) + (reflectionProb * brightnessEffect * 0.2);

    // Add small random variation for natural behavior
    const randomFactor = 0.1;
    const finalProb = reflectionProb * (1 + (Math.random() * 2 - 1) * randomFactor);

    // Enhanced reflection for wavelengths close to wall color
    if (wavelengthDiff < 30) { // If wavelengths are very close
      const proximityBoost = 1 + (30 - wavelengthDiff) / 30; // Up to 100% boost for exact match
      return Math.random() < (finalProb * proximityBoost) ? 'reflect' : 'absorb';
    }

    // Special handling for very dark colors (near black)
    if (this.brightness < 0.1) {
      // Increased absorption for all colors, especially yellow
      const darkAbsorption = 0.9; // 90% chance of absorption for very dark colors
      if (Math.random() < darkAbsorption) {
        return 'absorb';
      }
      // Additional check for yellow
      if (particleWavelength >= 570 && particleWavelength <= 590) {
        if (Math.random() < 0.95) { // 95% chance to absorb yellow for very dark colors
          return 'absorb';
        }
      }
    }

    // Progressive reflection based on final probability
    return Math.random() < finalProb ? 'reflect' : 'absorb';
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