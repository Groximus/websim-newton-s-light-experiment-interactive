export class Portal {
  constructor(x, y, color = 'blue') {
    this.x = x;
    this.y = y;
    this.radius = 30;
    this.color = color;
    this.attachedTo = null;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    const gradient = ctx.createRadialGradient(0, 0, this.radius * 0.2, 0, 0, this.radius);
    if (this.color === 'blue') {
      gradient.addColorStop(0, 'rgba(0, 0, 255, 0.8)');
      gradient.addColorStop(1, 'rgba(0, 0, 139, 0.2)');
    } else if (this.color === 'orange') {
      gradient.addColorStop(0, 'rgba(255, 165, 0, 0.8)');
      gradient.addColorStop(1, 'rgba(255, 69, 0, 0.2)');
    }

    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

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
    const dx = x - this.x;
    const dy = y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= this.radius + 10; // Add buffer for easier grabbing
  }

  checkCollision(particle) {
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= this.radius;
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }
}