export class ColorParticle {
  static nextId = 0;

  constructor(x, y, color, speed = 5) {
    this.id = ColorParticle.nextId++;
    this.x = x;
    this.y = y;
    this.color = color;
    this.speed = speed;
    this.angle = 0;
    this.isRefracted = false;
    this.gravity = 0;
    this.momentum = { x: 0, y: 0 };
    this.velocity = { x: 0, y: 0 };
    this.isFading = false;
    this.fadeStartTime = 0;
    this.opacity = 1;
    this.setZIndex(color);
    this.inMagnifyingGlass = false;
    this.entryTimeInMagnifyingGlass = null;
    this.touchedMagnifyingGlass = false;
    this.touchedOtherElement = false; 
    // Tracking for magnifying glass color feedback
    this.wasTransformedByMagnifier = false;
    this.lastMagnifierTransformTime = 0;
  }

  setZIndex(color) {
    const zIndexMap = {
      '#FF0000': 7, 
      '#FF7F00': 6, 
      '#FFFF00': 5, 
      '#00FF00': 4, 
      '#0000FF': 3, 
      '#4B0082': 2, 
      '#8B00FF': 1, 
      'white': 8    
    };
    this.zIndex = zIndexMap[color] || 1;
  }

  update() {
    this.velocity.y += this.gravity;

    this.x += this.velocity.x;
    this.y += this.velocity.y;
  }

  getDisplayColor(highQuality = false) {
    // Determine base color
    let baseColor = this.color;
    const cUpper = (this.color || '').toUpperCase();

    // High quality display color tweaks (before thermal)
    if (highQuality) {
      if (cUpper === '#FF7F00') {
        baseColor = '#FF3000';
      }
      if (cUpper === '#4B0082') {
        baseColor = '#1A00D0';
      }
    }

    // Apply thermal vision monochrome filter if inside any active thermal region
    if (typeof window !== 'undefined' && Array.isArray(window.activeThermalVisionRects)) {
      for (const tv of window.activeThermalVisionRects) {
        if (tv && typeof tv.containsPoint === 'function' && tv.containsPoint(this.x, this.y)) {
          let wl = this.getApproxWavelength(this.color);

          // Treat white light as at least infrared, and give it a small extra boost
          let extraBoost = 0;
          const c = String(this.color || '').toLowerCase();
          if (c === 'white' || c === '#ffffff') {
            wl = 800;          // same as infrared base wavelength
            extraBoost = 0.15; // make it even brighter if possible
          }

          // Map wavelength 400–800 nm to intensity 0–1 with a progressive falloff toward infrared.
          // 800nm (infrared / white) must remain fully white; wavelengths closer to 800 become
          // brighter progressively, while shorter wavelengths become noticeably darker.
          const clamped = Math.max(400, Math.min(800, wl));
          // normalized 0..1 (400->0, 800->1)
          const t = (clamped - 400) / 400;

          let intensity;
          if (clamped >= 800) {
            // Pure infrared or forced-white case stays fully white
            intensity = 1;
          } else {
            // Use an easing curve (exponent > 1) so mid/short wavelengths map to darker levels,
            // while values near 1 remain close to white — producing a progressive ramp.
            intensity = Math.pow(t, 1.6);

            // Apply a modest boost for white/infrared preference but not enough to make non-IR fully white
            intensity = Math.min(1, intensity + extraBoost * 0.6);
          }

          const level = Math.round(255 * intensity);
          return `rgb(${level}, ${level}, ${level})`;
        }
      }
    }

    return baseColor;
  }

  draw(ctx) {
    const hq = typeof window !== 'undefined' && window.highQualityGraphics;
    const displayColor = this.getDisplayColor(hq);

    ctx.save();
    if (hq) {
      // Scale glow: full for non-refracted white, 1/7 for refracted/decomposed and colored particles
      const isWhiteNotRefracted =
        (this.color === 'white' || this.color === '#FFFFFF') && !this.isRefracted;
      const glowFactor = isWhiteNotRefracted ? 1 : 1 / 7;

      ctx.globalAlpha = this.opacity * 0.7 * glowFactor;
      ctx.globalCompositeOperation = 'lighter';

      ctx.fillStyle = displayColor;

      // Core
      ctx.beginPath();
      ctx.arc(this.x, this.y, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Soft outer glow
      const gradient = ctx.createRadialGradient(
        this.x, this.y, 0,
        this.x, this.y, 8
      );
      gradient.addColorStop(0, displayColor);
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.beginPath();
      ctx.arc(this.x, this.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
    } else {
      // Original simple particle
      ctx.globalAlpha = this.opacity * 0.1; 
      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath();
      ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = displayColor;
      ctx.fill();
    }
    ctx.restore();
  }

  getApproxWavelength(color) {
    if (!color) return 550;
    const c = String(color).toLowerCase();

    const map = {
      '#ff0000': 700,
      '#ff7f00': 620,
      '#ffff00': 580,
      '#00ff00': 530,
      '#0000ff': 470,
      '#4b0082': 420,
      '#8b00ff': 400,
      '#ffffff': 550,
      'white': 550,
      '#000000': 800,    // infrared pseudo-color (black hex)
      'black': 800,      // infrared when specified as named color
      'infrared': 800    // explicit infrared label
    };
    if (map[c] !== undefined) return map[c];

    // Fallback: approximate from RGB
    const { r, g, b } = this.hexToRgbSafe(color);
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

  hexToRgbSafe(hex) {
    let c = (hex || '').replace('#', '');
    if (c.length === 3) {
      c = c.split('').map(ch => ch + ch).join('');
    }
    if (c.length !== 6 || /[^0-9a-f]/i.test(c)) {
      return { r: 255, g: 255, b: 255 };
    }
    const bigint = parseInt(c, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    return { r, g, b };
  }

  refract(prismAngle) {
    if (this.isRefracted) return;

    this.isRefracted = true;

    const colors = [
      { name: 'Red',    hex: '#FF0000', wavelength: 700, refractionIndex: 1.0515, angle: -0.136, gravity: 0.00 },
      { name: 'Orange', hex: '#FF7F00', wavelength: 620, refractionIndex: 1.0516, angle: -0.116, gravity: 0.00 },
      { name: 'Yellow', hex: '#FFFF00', wavelength: 580, refractionIndex: 1.0517, angle: -0.096, gravity: 0.00 },
      { name: 'Green',  hex: '#00FF00', wavelength: 530, refractionIndex: 1.0518, angle: -0.076, gravity: 0.00 },
      { name: 'Blue',   hex: '#0000FF', wavelength: 470, refractionIndex: 1.0519, angle: -0.056, gravity: 0.00 },
      { name: 'Indigo', hex: '#4B0082', wavelength: 420, refractionIndex: 1.0520, angle: -0.036, gravity: 0.00 },
      { name: 'Violet', hex: '#8B00FF', wavelength: 400, refractionIndex: 1.0521, angle: -0.016, gravity: 0.00 }
    ];

    if (typeof window !== 'undefined' && window.enableInfrared) {
      colors.push({
        name: 'Infrared',
        hex: '#000000',
        wavelength: 800,
        refractionIndex: 1.0514,
        angle: -0.176,
        gravity: 0.00
      });
    }

    const clonedParticles = [];
    colors.forEach((colorInfo) => {
      const clonedParticle = new ColorParticle(this.x, this.y, colorInfo.hex, this.speed);
      clonedParticle.isRefracted = true;
      clonedParticle.gravity = colorInfo.gravity;

      const incidentAngle = Math.atan2(this.velocity.y, this.velocity.x);
      const n1 = 1.0;  
      const n2 = colorInfo.refractionIndex;

      const theta1 = incidentAngle - prismAngle;
      const theta2 = Math.asin((n1 * Math.sin(theta1)) / n2);

      const finalAngle = prismAngle + theta2 + colorInfo.angle;

      clonedParticle.momentum.x = this.velocity.x;
      clonedParticle.momentum.y = this.velocity.y;

      clonedParticle.velocity.x = this.speed * Math.cos(finalAngle);
      clonedParticle.velocity.y = this.speed * Math.sin(finalAngle);

      clonedParticles.push(clonedParticle);
    });

    return clonedParticles;
  }

  isOnScreen(width, height) {
    return this.x >= 0 && this.x <= width && this.y >= 0 && this.y <= height;
  }
}