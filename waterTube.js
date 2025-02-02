export class WaterTube {
  constructor(x, y, width = 100, height = 200, angle = 0) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.angle = angle; // in degrees
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    // Draw semi-transparent blue rectangle to represent water
    ctx.fillStyle = 'rgba(0, 0, 255, 0.3)';
    ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);

    // Draw an outline
    ctx.strokeStyle = 'rgba(0, 0, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-this.width / 2, -this.height / 2, this.width, this.height);

    ctx.restore();
  }

  checkCollision(particle) {
    // Transform particle position into water tube's local coordinate system
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;

    const angleRad = (-this.angle * Math.PI) / 180;
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);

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

  containsPoint(x, y) {
    // For drag-and-drop functionality
    const dx = x - this.x;
    const dy = y - this.y;

    const angleRad = (-this.angle * Math.PI) / 180;
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);

    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    const buffer = 10; // Pixels of extra clickable area

    return (
      localX >= -this.width / 2 - buffer &&
      localX <= this.width / 2 + buffer &&
      localY >= -this.height / 2 - buffer &&
      localY <= this.height / 2 + buffer
    );
  }
}