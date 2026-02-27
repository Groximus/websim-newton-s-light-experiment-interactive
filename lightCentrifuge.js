export class LightCentrifuge {
  constructor(x, y, radius = 60) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0;
    this.attachedTo = null;
    this.capturedParticles = new Map(); // Map of particle.id -> {angle, distance, speed, lastSeenFrame}
    this.particleLimit = 1000; // Maximum particles the centrifuge can hold
    this.speedMultiplier = 1; // Multiplier for particle speed inside
    this.frameCounter = 0;
  }

  draw(ctx) {
    this.frameCounter++;
    // Cleanup particles that were not seen in the previous frame
    // This handles particles that were deleted (off-screen, hit wall, etc.)
    // or those that were released but not explicitly cleared
    for (const [id, data] of this.capturedParticles) {
      if (data.lastSeenFrame < this.frameCounter - 1) {
        this.capturedParticles.delete(id);
      }
    }

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    // Draw outer ring
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(100, 200, 255, 0.7)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw inner ring
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 0.7, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(100, 200, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw center core
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(100, 200, 255, 0.8)';
    ctx.fill();

    // Draw rotating indicator lines
    for (let i = 0; i < 4; i++) {
      const lineAngle = (i * Math.PI / 2);
      const innerR = this.radius * 0.7;
      const outerR = this.radius;
      
      ctx.beginPath();
      ctx.moveTo(Math.cos(lineAngle) * innerR, Math.sin(lineAngle) * innerR);
      ctx.lineTo(Math.cos(lineAngle) * outerR, Math.sin(lineAngle) * outerR);
      ctx.strokeStyle = 'rgba(100, 200, 255, 0.4)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Draw socket marker if not hidden
    if (!window.hideConnections) {
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
      ctx.fill();
    }

    ctx.restore();

    // Rotate the visual indicator, scaled by speed multiplier
    this.angle += 0.5 * this.speedMultiplier;
    if (this.angle >= 360) this.angle -= 360;
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= this.radius + 10;
  }

  checkCollision(particle) {
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= this.radius;
  }

  captureParticle(particle, skipMovement = false) {
    // Determine if we are already capturing this particle
    let data = this.capturedParticles.get(particle.id);

    if (!data) {
      // Check if particle limit is reached for new capture
      if (this.capturedParticles.size >= this.particleLimit) {
        return false;
      }

      // New capture setup
      const dx = particle.x - this.x;
      const dy = particle.y - this.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const currentAngle = Math.atan2(dy, dx);

      const minOrbit = this.radius * 0.35;
      const maxOrbit = this.radius * 0.6;
      const clampedDistance = Math.max(minOrbit, Math.min(distance, maxOrbit));

      data = {
        angle: currentAngle,
        distance: clampedDistance,
        speed: 0.05, // Orbital speed (radians per frame)
        lastSeenFrame: this.frameCounter
      };
      this.capturedParticles.set(particle.id, data);
    } else {
      // Update entry for existing capture
      data.lastSeenFrame = this.frameCounter;
      // Track orbital angle internally even if skipMovement is true
      data.angle += data.speed * this.speedMultiplier;
      if (data.angle >= Math.PI * 2) data.angle -= Math.PI * 2;
    }

    // ALWAYS apply the centrifuge's speed multiplier to the particle's movement speed while inside
    const baseSpeed = particle.speed;
    const effectiveSpeed = baseSpeed * this.speedMultiplier;
    particle.speed = effectiveSpeed;

    // Only force orbital position and tangential velocity if not skipping movement for priority elements
    if (!skipMovement) {
      particle.x = this.x + Math.cos(data.angle) * data.distance;
      particle.y = this.y + Math.sin(data.angle) * data.distance;
      particle.velocity.x = -Math.sin(data.angle) * effectiveSpeed;
      particle.velocity.y = Math.cos(data.angle) * effectiveSpeed;
    }

    return true;
  }

  releaseParticle(particleId) {
    this.capturedParticles.delete(particleId);
  }

  isParticleCaptured(particleId) {
    return this.capturedParticles.has(particleId);
  }
}