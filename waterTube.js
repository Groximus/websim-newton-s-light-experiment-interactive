export class WaterTube {
  constructor(x, y, width = 100, height = 200, angle = 0) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.angle = angle;
    this.particlesInside = new Map();
    this.density = 1; // Default density value
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    ctx.fillStyle = 'rgba(0, 0, 255, 0.3)'; // Semi-transparent blue
    ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);

    ctx.strokeStyle = 'rgba(0, 