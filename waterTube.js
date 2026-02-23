export class WaterTube {
  constructor(x, y, width = 100, height = 200, angle = 360) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.angle = angle;
    this.density = 1;
    this.particlesInside = new Map();
    this.attachedTo = null;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    ctx.fillStyle = 'rgba(0, 0, 255, 0.3)'; // Semi-transparent blue
    ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);

    ctx.strokeStyle = 'rgba(0, 0, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-this.width / 2, -this.height / 2, this.width, this.height);

    // Draw 'place for socket' if not hidden
    if (!window.hideConnections) {
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 0, 0, 0.5)'; // Transparent red circle
      ctx.fill();
    }

    ctx.restore();
  }

  containsPoint(x, y) {
    // Transform point into the water tube's local coordinate system
    const dx = x - this.x;
    const dy = y - this.y;

    const angleRad = (-this.angle * Math.PI) / 180;
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);

    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    // Check if point is within water tube boundaries
    return (
      localX >= -this.width / 2 &&
      localX <= this.width / 2 &&
      localY >= -this.height / 2 &&
      localY <= this.height / 2
    );
  }

  checkCollision(particle) {
    return this.containsPoint(particle.x, particle.y);
  }

  updateParticles(particles, currentTime) {
    particles.forEach((particle) => {
      const id = particle.id; // Each particle has a unique id

      if (this.checkCollision(particle)) {
        // Particle is inside the water tube
        if (!this.particlesInside.has(id)) {
          // Store original speed when entering the tube
          this.particlesInside.set(id, {
            enterTime: currentTime,
            originalSpeed: particle.speed,
          });
        }

        const data = this.particlesInside.get(id);

        // Compute a slowed-down speed based on tube density
        const originalSpeed = data.originalSpeed;
        const slowFactor = 1 / (1 + this.density); // density 1 => 0.5, density 5 => ~0.17
        const slowedSpeed = originalSpeed * slowFactor;

        // Rescale velocity to the slowed speed
        const vx = particle.velocity.x;
        const vy = particle.velocity.y;
        const mag = Math.sqrt(vx * vx + vy * vy);

        if (mag > 0) {
          const scale = slowedSpeed / mag;
          particle.velocity.x *= scale;
          particle.velocity.y *= scale;
        }

        // Keep particle.speed in sync with its current magnitude
        particle.speed = slowedSpeed;
      } else {
        // Particle is outside the water tube
        if (this.particlesInside.has(id)) {
          const data = this.particlesInside.get(id);
          const originalSpeed = data.originalSpeed;

          // Restore original speed and rescale velocity back
          const vx = particle.velocity.x;
          const vy = particle.velocity.y;
          const mag = Math.sqrt(vx * vx + vy * vy);

          if (mag > 0) {
            const scale = originalSpeed / mag;
            particle.velocity.x *= scale;
            particle.velocity.y *= scale;
          }

          particle.speed = originalSpeed;

          this.particlesInside.delete(id);
        }
      }
    });
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }
}