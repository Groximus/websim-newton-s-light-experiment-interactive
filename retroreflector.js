export class Retroreflector {
  constructor(x, y, radius = 50) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0;
    this.attachedTo = null;
    this.controlsVisible = false;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    // Draw outer casing
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(200, 200, 200, 0.8)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Retroreflective pattern (faceted look)
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4;
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(angle) * this.radius, Math.sin(angle) * this.radius);
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Central glow
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, this.radius);
    grad.addColorStop(0, 'rgba(150, 200, 255, 0.3)');
    grad.addColorStop(1, 'rgba(150, 200, 255, 0.05)');
    ctx.fillStyle = grad;
    ctx.fill();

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

  reflect(particle) {
    // A retroreflector reflects light exactly back to its source
    particle.velocity.x = -particle.velocity.x;
    particle.velocity.y = -particle.velocity.y;
    
    // Nudge particle out of the radius to prevent stuck loops
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > 0) {
      const push = this.radius + 2;
      particle.x = this.x + (dx / dist) * push;
      particle.y = this.y + (dy / dist) * push;
    }
    
    return true;
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }
}