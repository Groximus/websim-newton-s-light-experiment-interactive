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

  updateParticles(particles) {
    const currentTime = performance.now();
    for (let particle of particles) {
      if (this.checkCollision(particle)) {
        if (!this.particlesInside.has(particle)) {
          this.particlesInside.set(particle, currentTime);
        } else {
          const lastUpdateTime = this.particlesInside.get(particle);
          if (currentTime - lastUpdateTime >= 100) {
            particle.gravity *= 3;
            this.particlesInside.set(particle, currentTime);
          }
        }
      } else {
        if (this.particlesInside.has(particle)) {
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