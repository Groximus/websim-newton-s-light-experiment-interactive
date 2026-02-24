export class PhotoSensor {
  constructor(x, y, radius = 60) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0;
    this.particleCount = 0;
    this.attachedTo = null;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    // Draw outer circle
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(100, 200, 255, 0.6)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw semi-transparent fill
    ctx.fillStyle = 'rgba(100, 200, 255, 0.1)';
    ctx.fill();

    // Draw particle count text
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.font = '20px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.particleCount.toString(), 0, 0);

    // Draw 'place for socket' if not hidden
    if (!window.hideConnections) {
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
      ctx.fill();
    }

    ctx.restore();
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }

  updateParticleCount(particles) {
    this.particleCount = 0;
    particles.forEach(particle => {
      if (this.containsPoint(particle.x, particle.y)) {
        this.particleCount++;
      }
    });
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= this.radius;
  }
}