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
    // Black wall absorbs everything
    const wallColorRgb = this.hexToRgb(this.color);
    if (wallColorRgb.r === 0 && wallColorRgb.g === 0 && wallColorRgb.b === 0) {
      return 'absorb';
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
      'white':   560   // White as mid-spectrum
    };

    const normalizedColorUpper = String(particle.color || '').toUpperCase();
    const normalizedColorLower = String(particle.color || '').toLowerCase();
    const isWhiteParticle =
      normalizedColorUpper === '#FFFFFF' ||
      normalizedColorLower === 'white';

    // this.wavelength is assigned when the wall color is selected
    const wallWavelength = this.wavelength != null ? this.wavelength : 560;
    const sigma = 100; // controls wavelength falloff
    const brightness = this.brightness != null ? this.brightness : 1;
    const randomFactor = 0.05;

    // Special handling for white particles: treat them as being decomposed
    // into 7 (or 8 with infrared) component wavelengths and aggregate the
    // reflection probability over all components.
    if (isWhiteParticle) {
      // Base spectrum: R,O,Y,G,B,Indigo,Violet
      const componentWavelengths = [700, 620, 580, 530, 470, 420, 400];

      // Optionally include an infrared component around 800nm
      if (typeof window !== 'undefined' && window.enableInfrared) {
        componentWavelengths.push(800);
      }

      // Combine probabilities: chance that at least one component reflects
      let combinedNoReflectProb = 1.0;

      componentWavelengths.forEach((wl) => {
        const diff = Math.abs(wallWavelength - wl);
        let p = Math.exp(-Math.pow(diff / sigma, 2)); // wavelength-based
        p = Math.max(0, Math.min(1, p));
        p *= brightness; // scale by wall brightness
        combinedNoReflectProb *= (1 - p);
      });

      let combinedReflectProb = 1 - combinedNoReflectProb;

      // Small random variation to avoid perfectly deterministic behavior
      combinedReflectProb *= (1 + (Math.random() * 2 - 1) * randomFactor);
      combinedReflectProb = Math.max(0, Math.min(1, combinedReflectProb));

      return Math.random() < combinedReflectProb ? 'reflect' : 'absorb';
    }

    // --- Original behaviour for non-white particles (unchanged) ---

    // Get particle wavelength; default to mid-spectrum if unknown
    let particleWavelength = wavelengthMap[normalizedColorUpper];
    if (particleWavelength == null) {
      particleWavelength = wavelengthMap[normalizedColorLower] || 560;
    }

    const diff = Math.abs(wallWavelength - particleWavelength);

    // Base reflection probability purely from wavelength distance:
    // - 100% when wavelengths match
    // - falls off sharply with distance (Gaussian-like)
    //   σ ~ 100nm makes red reflect green ~5%, blue ~0.4%, violet ~0.01% at max brightness
    let reflectionProb = Math.exp(-Math.pow(diff / sigma, 2));

    // Clamp to [0,1]
    reflectionProb = Math.max(0, Math.min(1, reflectionProb));

    // Brightness scales the overall reflectivity:
    // 0% brightness => 0% reflection; 100% brightness => full reflectionProb
    reflectionProb *= brightness;

    // Small random variation to avoid perfectly deterministic behavior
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