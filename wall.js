export class Wall {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 20;
    this.height = 200;
    this.angle = 0;
  }
  
  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    
    // Draw wall
    ctx.beginPath();
    ctx.rect(-this.width/2, -this.height/2, this.width, this.height);
    ctx.fillStyle = '#333333';
    ctx.strokeStyle = '#444444';
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
    
    ctx.restore();
  }
  
  checkCollision(particle) {
    // Transform particle position relative to wall's coordinate system
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    
    // Rotate point
    const rotatedX = dx * Math.cos(-this.angle) - dy * Math.sin(-this.angle);
    const rotatedY = dx * Math.sin(-this.angle) + dy * Math.cos(-this.angle);
    
    // Check if rotated point is inside wall bounds
    return Math.abs(rotatedX) < this.width/2 && Math.abs(rotatedY) < this.height/2;
  }
  
  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    const rotatedX = dx * Math.cos(-this.angle) - dy * Math.sin(-this.angle);
    const rotatedY = dx * Math.sin(-this.angle) + dy * Math.cos(-this.angle);
    return Math.abs(rotatedX) < this.width/2 && Math.abs(rotatedY) < this.height/2;
  }
}