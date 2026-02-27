export class GravitationalField {
  constructor(x, y, radius = 80) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0; // Visual/Attachment rotation
    this.increaseRate = 1; // Wavelength increase (nm per 100ms)
    this.attachedTo = null;
    this.controlsVisible = false;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    // Dash pattern for the outer bounds
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(150, 100, 255, 0.4)';
    ctx.setLineDash([8, 4]);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);

    // Radial gradient for the field aura
    const grad = ctx.createRadialGradient(0, 0, this.radius * 0.2, 0, 0, this.radius);
    grad.addColorStop(0, 'rgba(150, 100, 255, 0.15)');
    grad.addColorStop(0.7, 'rgba(150, 100, 255, 0.05)');
    grad.addColorStop(1, 'rgba(150, 100, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Center indicator
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(150, 100, 255, 0.6)';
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
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= this.radius + 5;
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }
}