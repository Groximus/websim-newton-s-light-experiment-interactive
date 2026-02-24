export class PhotoSensor {
  constructor(x, y, radius = 40) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0;
    this.currentCount = 0;
    this.attachedTo = null;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    // Outer circle
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(50, 150, 255, 0.15)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(80, 180, 255, 0.9)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner ring
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 0.6, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(120, 220, 255, 0.9)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Count text
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.currentCount.toString(), 0, 0);

    // Socket marker
    if (!window.hideConnections) {
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
      ctx.fill();
    }

    ctx.restore();
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    return dist <= this.radius + 10;
  }

  isInside(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    return dist <= this.radius;
  }
}