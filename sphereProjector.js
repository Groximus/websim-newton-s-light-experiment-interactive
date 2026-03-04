export class SphereProjector {
  constructor(x, y, radius = 60) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0;
    this.attachedTo = null;
    this.controlsVisible = false;

    // Spiral behavior: angle in radians and step per emitted particle
    this.currentAngle = 0;
    this.spiralStepDeg = 4; // degrees per particle (default)

    // Cooldown before the same particle can be redirected again (ms)
    this.redirectionCooldownMs = 1000;

    // When true, white light is decomposed into colors; when false it is redirected as white
    this.decomposesWhite = true;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    // Outer circle
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    const outerGrad = ctx.createRadialGradient(0, 0, this.radius * 0.3, 0, 0, this.radius);
    outerGrad.addColorStop(0, 'rgba(150, 200, 255, 0.25)');
    outerGrad.addColorStop(1, 'rgba(50, 80, 120, 0.9)');
    ctx.fillStyle = outerGrad;
    ctx.fill();

    ctx.strokeStyle = 'rgba(200, 220, 255, 0.9)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Inner spiral indicator
    ctx.beginPath();
    const turns = 2;
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const r = this.radius * t * 0.8;
      const a = t * turns * Math.PI * 2 + (this.currentAngle || 0);
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Socket marker
    if (!window.hideConnections) {
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
      ctx.fill();
    }

    ctx.restore();
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    return Math.sqrt(dx * dx + dy * dy) <= this.radius + 5;
  }

  checkCollision(particle) {
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    return Math.sqrt(dx * dx + dy * dy) <= this.radius;
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }

  /**
   * Handle a particle collision.
   * - White, not yet refracted (or white from magnifier): decompose into full spectrum.
   * - Other particles: simply redirect radially outward from center (gentle push).
   * newParticles: array to push newly created particles into.
   * ColorParticleClass: constructor to create new particles (ColorParticle).
   * currentTime: timestamp in ms used for cooldown checks.
   */
  handleCollision(particle, newParticles, ColorParticleClass, currentTime) {
    const now = typeof currentTime === 'number' ? currentTime : performance.now();
    const cooldown = Math.max(10, Math.min(5000, this.redirectionCooldownMs || 0));

    if (
      particle.lastSphereProjectorRedirectTime &&
      now - particle.lastSphereProjectorRedirectTime < cooldown
    ) {
      // Too soon since last redirection by any sphere projector; ignore this hit
      return 'keep';
    }

    // As soon as a particle touches the sphere projector, snap it to the center
    // so that all redirections originate from the projector's center.
    particle.x = this.x;
    particle.y = this.y;

    const isWhiteSource =
      (particle.color === 'white' && !particle.isRefracted) ||
      (particle.color === '#FFFFFF' && particle.touchedMagnifyingGlass && !particle.isRefracted);

    if (this.decomposesWhite && isWhiteSource && ColorParticleClass) {
      // Record redirection time for cooldown
      particle.lastSphereProjectorRedirectTime = now;
      // Spectrum set (no angle differentiation; spiral handles direction)
      const colors = [
        { hex: '#FF0000', wavelength: 700 },
        { hex: '#FF7F00', wavelength: 620 },
        { hex: '#FFFF00', wavelength: 580 },
        { hex: '#00FF00', wavelength: 530 },
        { hex: '#00FFFF', wavelength: 490 },
        { hex: '#0000FF', wavelength: 470 },
        { hex: '#4B0082', wavelength: 420 },
        { hex: '#8B00FF', wavelength: 400 }
      ];

      if (window.enableInfrared) {
        colors.push({ hex: '#000000', wavelength: 800 });
      }
      if (window.enableUltraviolet) {
        colors.push({ hex: '#000000', wavelength: 300 });
      }

      const stepRad = (this.spiralStepDeg * Math.PI) / 180;

      colors.forEach((cInfo) => {
        const angle = this.currentAngle;
        this.currentAngle += stepRad;

        const speed = particle.speed || 4.5;
        const spawned = new ColorParticleClass(this.x, this.y, cInfo.hex, speed);
        spawned.wavelength = cInfo.wavelength;
        spawned.isRefracted = true;
        spawned.velocity.x = speed * Math.cos(angle);
        spawned.velocity.y = speed * Math.sin(angle);
        spawned.lastCentrifugeMultiplier = particle.lastCentrifugeMultiplier || 1.0;
        spawned.lastMagnifierMultiplier = particle.lastMagnifierMultiplier || 1.0;

        newParticles.push(spawned);
      });

      // Remove original white particle
      return 'remove';
    }

    // Non-white: redirect in a spiral fashion (no further decomposition)
    particle.lastSphereProjectorRedirectTime = now;

    const stepRad = (this.spiralStepDeg * Math.PI) / 180;
    const angle = this.currentAngle;
    this.currentAngle += stepRad;

    const speed = particle.speed || 4.5;

    // Set velocity along current spiral angle
    particle.velocity.x = speed * Math.cos(angle);
    particle.velocity.y = speed * Math.sin(angle);

    // Gently push particle outward from the center along the spiral direction
    const minRadius = this.radius * 0.5;
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (!isFinite(dist) || dist < minRadius) {
      particle.x = this.x + Math.cos(angle) * minRadius;
      particle.y = this.y + Math.sin(angle) * minRadius;
    }

    particle.touchedOtherElement = true;

    return 'keep';
  }
}