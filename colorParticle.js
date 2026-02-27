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
    this.lastCentrifugeMultiplier = 1.0;
    this.lastMagnifierMultiplier = 1.0;
    // Tracking for magnifying glass color feedback
    this.wasTransformedByMagnifier = false;
    this.lastMagnifierTransformTime = 0;
  }

  wavelengthToHex(wl) {
    if (wl >= 800) return '#000000'; // Infrared floor
    if (wl <= 400) return '#8B00FF'; // Violet floor

    const colors = [
      { wl: 400, hex: '#8B00FF' }, // Violet
      { wl: 420, hex: '#4B0082' }, // Indigo
      { wl: 470, hex: '#0000FF' }, // Blue
      { wl: 490, hex: '#00FFFF' }, // Cyan
      { wl: 530, hex: '#00FF00' }, // Green
      { wl: 580, hex: '#FFFF00' }, // Yellow
      { wl: 620, hex: '#FF7F00' }, // Orange
      { wl: 700, hex: '#FF0000' }, // Red
      { wl: 800, hex: '#000000' }  // Infrared
    ];

    for (let i = 0; i < colors.length - 1; i++) {
      if (wl >= colors[i].wl && wl <= colors[i + 1].wl) {
        const t = (wl - colors[i].wl) / (colors[i + 1].wl - colors[i].wl);
        return this.lerpColor(colors[i].hex, colors[i + 1].hex, t);
      }
    }
    return '#000000';
  }

  lerpColor(a, b, t) {
    const ah = parseInt(a.replace(/#/g, ''), 16),
      ar = ah >> 16, ag = (ah >> 8) & 0xff, ab = ah & 0xff,
      bh = parseInt(b.replace(/#/g, ''), 16),
      br = bh >> 16, bg = (bh >> 8) & 0xff, bb = bh & 0xff,
      rr = ar + t * (br - ar),
      rg = ag + t * (bg - ag),
      rb = ab + t * (bb - ab);
    return '#' + ((1 << 24) + (rr << 16) + (rg << 8) + rb | 0).toString(16).slice(1);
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

  update(currentTime) {
    this.velocity.y += this.gravity;

    this.x += this.velocity.x;
    this.y += this.velocity.y;

    // Apply smooth perpendicular waviness based on global settings
    if (typeof window !== 'undefined') {
      const wavyness = window.particleWavyness || 0;          // per-particle rhythm (0–100)
      const unionWavyness = window.particleWavynessUnion || 0; // shared rhythm (0–100)
      const totalWavyness = wavyness + unionWavyness;

      if (totalWavyness > 0) {
        const angle = Math.atan2(this.velocity.y, this.velocity.x) || 0;

        // Perpendicular unit vector to current direction
        const nx = -Math.sin(angle);
        const ny = Math.cos(angle);

        // Amplitude grows with combined wavyness (0px–20px at 200 total, effectively 0–10 in normal use)
        const amplitude = totalWavyness * 0.1;

        // Frequency scales gently with total wavyness to keep it smooth
        const baseFreq = 0.003;                  // rad/ms
        const extraFreq = 0.00007 * totalWavyness;
        const freq = baseFreq + extraFreq;

        const t = (currentTime || performance.now());

        // Union wavyness: all particles share the same phase when union slider > 0
        // Per-particle wavyness: only when union is 0, keep old independent rhythm.
        let phase = t * freq;
        if (unionWavyness === 0 && wavyness > 0) {
          phase += this.id * 0.5;
        }

        const offset = Math.sin(phase) * amplitude;

        this.x += nx * offset;
        this.y += ny * offset;
      }
    }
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
          const isWhiteColor = (c === 'white' || c === '#ffffff');
          if (isWhiteColor) {
            wl = 800;          // same as infrared base wavelength
            extraBoost = 0.15; // make it even brighter if possible
          }

          // Map wavelength 400–800 nm to intensity 0–1
          // 800nm (infrared / white) = brightest
          // 400nm (violet) = darkest
          const clamped = Math.max(400, Math.min(800, wl));
          let intensity = (clamped - 400) / 400; // 400 -> 0, 800 -> 1

          // For non-white colors near infrared, make brightness more restrictive:
          // wavelengths >= 700nm get progressively dimmer toward 700nm,
          // while 800nm stays at full brightness.
          if (!isWhiteColor && clamped >= 700) {
            const t = (clamped - 700) / 100;   // 700 -> 0, 800 -> 1
            const scale = 0.4 + 0.6 * t;       // 700 -> 0.4, 800 -> 1
            intensity *= scale;
          }

          intensity = Math.min(1, intensity + extraBoost); // boost whites a bit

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
    const sizeMul =
      typeof window !== 'undefined' && window.particleSizeMultiplier
        ? window.particleSizeMultiplier
        : 1.0;
    const blurMul =
      typeof window !== 'undefined' && typeof window.particleBlurMultiplier === 'number'
        ? window.particleBlurMultiplier
        : 0.0;

    // Reinterpret "blur" as a cheap softness/size boost (no canvas filters)
    const softnessFactor = 1 + blurMul * 0.4; // up to ~5x radius at 10
    const alphaFalloff = 1 / (1 + blurMul * 0.3); // higher blur => softer (lower alpha)

    ctx.save();
    if (hq) {
      // Scale glow: full for non-refracted white, 1/7 for refracted/decomposed and colored particles
      const isWhiteNotRefracted =
        (this.color === 'white' || this.color === '#FFFFFF') && !this.isRefracted;
      const glowFactor = isWhiteNotRefracted ? 1 : 1 / 7;

      ctx.globalAlpha = this.opacity * 0.7 * glowFactor * alphaFalloff;
      ctx.globalCompositeOperation = 'lighter';

      ctx.fillStyle = displayColor;

      const coreRadius = 2.5 * sizeMul * softnessFactor;
      const glowRadius = 8 * sizeMul * softnessFactor;

      // Safety check for finite coordinates and radius to prevent CanvasRenderingContext2D errors
      if (!isFinite(this.x) || !isFinite(this.y) || !isFinite(glowRadius) || glowRadius <= 0) {
        ctx.restore();
        return;
      }

      // Core
      ctx.beginPath();
      ctx.arc(this.x, this.y, coreRadius, 0, Math.PI * 2);
      ctx.fill();

      // Soft outer glow
      const gradient = ctx.createRadialGradient(
        this.x, this.y, 0,
        this.x, this.y, glowRadius
      );
      gradient.addColorStop(0, displayColor);
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.beginPath();
      ctx.arc(this.x, this.y, glowRadius, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
    } else {
      // Simple particle with soft size-based "blur"
      ctx.globalAlpha = this.opacity * 0.1 * alphaFalloff;
      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath();
      ctx.arc(this.x, this.y, 2 * sizeMul * softnessFactor, 0, Math.PI * 2);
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
      '#00ffff': 490,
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

    const referenceAngle = -0.066; // Cyan as reference (middle color)
    const multiplier = (typeof window !== 'undefined' && window.angleDifferentiation) || 1.0;

    const colors = [
      { name: 'Red',    hex: '#FF0000', wavelength: 700, refractionIndex: 1.0515,  baseAngle: -0.1360, gravity: 0.00 },
      { name: 'Orange', hex: '#FF7F00', wavelength: 620, refractionIndex: 1.0516,  baseAngle: -0.1189, gravity: 0.00 },
      { name: 'Yellow', hex: '#FFFF00', wavelength: 580, refractionIndex: 1.0517,  baseAngle: -0.1017, gravity: 0.00 },
      { name: 'Green',  hex: '#00FF00', wavelength: 530, refractionIndex: 1.0518,  baseAngle: -0.0846, gravity: 0.00 },
      { name: 'Cyan',   hex: '#00FFFF', wavelength: 490, refractionIndex: 1.05185, baseAngle: -0.0674, gravity: 0.00 },
      { name: 'Blue',   hex: '#0000FF', wavelength: 470, refractionIndex: 1.0519,  baseAngle: -0.0503, gravity: 0.00 },
      { name: 'Indigo', hex: '#4B0082', wavelength: 420, refractionIndex: 1.0520,  baseAngle: -0.0331, gravity: 0.00 },
      { name: 'Violet', hex: '#8B00FF', wavelength: 400, refractionIndex: 1.0521,  baseAngle: -0.0160, gravity: 0.00 }
    ];

    if (typeof window !== 'undefined' && window.enableInfrared) {
      colors.push({
        name: 'Infrared',
        hex: '#000000',
        wavelength: 800,
        refractionIndex: 1.0514,
        baseAngle: -0.176,
        gravity: 0.00
      });
    }

    // Apply angle differentiation multiplier
    colors.forEach(color => {
      const diff = color.baseAngle - referenceAngle;
      color.angle = referenceAngle + (diff * multiplier);
    });

    const clonedParticles = [];
    colors.forEach((colorInfo) => {
      const clonedParticle = new ColorParticle(this.x, this.y, colorInfo.hex, this.speed);
      clonedParticle.lastCentrifugeMultiplier = this.lastCentrifugeMultiplier;
      clonedParticle.lastMagnifierMultiplier = this.lastMagnifierMultiplier;
      clonedParticle.isRefracted = true;
      clonedParticle.gravity = colorInfo.gravity;

      const incidentAngle = Math.atan2(this.velocity.y, this.velocity.x);
      const n1 = 1.0;  
      const n2 = colorInfo.refractionIndex;

      const theta1 = incidentAngle - prismAngle;
      const ratio = (n1 * Math.sin(theta1)) / n2;
      // Clamp to [-1, 1] to avoid NaN from Math.asin due to float precision or total internal reflection
      const theta2 = Math.asin(Math.max(-1, Math.min(1, ratio)));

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