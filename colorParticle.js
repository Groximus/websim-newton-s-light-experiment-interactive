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

    /**
     * These flags are used by MagnifyingGlass and the main update loop to
     * coordinate color mixing and avoid double-processing:
     *
     *  - inMagnifyingGlass / entryTimeInMagnifyingGlass:
     *      track how long a particle has been sitting inside a lens so we
     *      can optionally delete it after a short stay.
     *
     *  - touchedMagnifyingGlass:
     *      set by MagnifyingGlass.handleParticle() to mark that this particle
     *      has just been processed by a lens. checkCollision() uses this to
     *      ignore repeated collisions until the particle hits something else.
     *
     *  - touchedOtherElement:
     *      set in script.js whenever the particle interacts with any other
     *      optical element. As soon as this flips to true, the next time the
     *      particle passes a magnifying glass it is allowed to be processed again.
     */
    this.inMagnifyingGlass = false;
    this.entryTimeInMagnifyingGlass = null;
    this.touchedMagnifyingGlass = false;
    this.touchedOtherElement = false; 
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

  draw(ctx) {
    const hq = typeof window !== 'undefined' && window.highQualityGraphics;
    ctx.save();
    if (hq) {
      // Scale glow: full for non-refracted white, 1/7 for refracted/decomposed and colored particles
      const isWhiteNotRefracted =
        (this.color === 'white' || this.color === '#FFFFFF') && !this.isRefracted;
      const glowFactor = isWhiteNotRefracted ? 1 : 1 / 7;

      ctx.globalAlpha = this.opacity * 0.7 * glowFactor;
      ctx.globalCompositeOperation = 'lighter';

      // Adjust display color for better hue perception in HQ mode
      let displayColor = this.color;
      const c = (this.color || '').toUpperCase();
      // Make orange appear more reddish
      if (c === '#FF7F00') {
        displayColor = '#FF3000';
      }
      // Make indigo look more between blue and violet (more bluish than violet)
      if (c === '#4B0082') {
        displayColor = '#1A00D0';
      }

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
      ctx.fillStyle = this.color;
      ctx.fill();
    }
    ctx.restore();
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