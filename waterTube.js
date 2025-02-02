export class WaterTube {
  constructor(x, y, width = 100, height = 200, angle = 0) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.angle = angle;
    this.particlesInside = new Map();
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    ctx.fillStyle = 'rgba(0, 0, 255, 0.3)'; // Semi-transparent blue
    ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);

    ctx.strokeStyle = 'rgba(0, 0, 255, 0.5)'; // Blue border
    ctx.lineWidth = 2;
    ctx.strokeRect(-this.width / 2, -this.height / 2, this.width, this.height);

    ctx.restore();
  }

  checkCollision(particle) {
    // Transform particle position into water tube's local coordinate system
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;

    const cos = Math.cos((-this.angle * Math.PI) / 180);
    const sin = Math.sin((-this.angle * Math.PI) / 180);

    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    // Check if particle is within water tube boundaries
    return (
      localX >= -this.width / 2 &&
      localX <= this.width / 2 &&
      localY >= -this.height / 2 &&
      localY <= this.height / 2
    );
  }

  updateParticles(particles, currentTime) {
    for (let particle of particles) {
      if (this.checkCollision(particle)) {
        if (!this.particlesInside.has(particle)) {
          // Particle just entered
          this.particlesInside.set(particle, {
            originalGravity: particle.gravity,
            lastIncrementTime: currentTime
          });
        } else {
          // Particle is already inside
          const data = this.particlesInside.get(particle);
          if (currentTime - data.lastIncrementTime >= 100) {
            // Increase gravity by 0.1 every 100ms
            particle.gravity += 0.1;
            data.lastIncrementTime += 100;
          }
        }
      } else {
        if (this.particlesInside.has(particle)) {
          // Particle just exited
          const data = this.particlesInside.get(particle);
          // Restore original gravity
          particle.gravity = data.originalGravity;
          this.particlesInside.delete(particle);
        }
      }
    }
  }

  containsPoint(x, y) {
    // Similar to checkCollision but for mouse coordinates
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