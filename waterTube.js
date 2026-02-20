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
        if (!this.particlesInside.has(id)) {
          // Particle is entering the water tube
          this.particlesInside.set(id, {
            enterTime: currentTime,
            lastUpdateTime: currentTime,
            originalGravity: particle.gravity,
          });
        } else {
          // Particle is already inside
          const data = this.particlesInside.get(id);
          if (currentTime - data.lastUpdateTime >= 100) {
            // Increase gravity based on density
            particle.gravity += 0.1 * this.density;
            data.lastUpdateTime = currentTime;
          }
        }
      } else {
        if (this.particlesInside.has(id)) {
          // Particle is exiting the water tube
          const data = this.particlesInside.get(id);
          particle.gravity = data.originalGravity; // Reset gravity to original value
          this.particlesInside.delete(id);
        }
      }
    });
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }
}