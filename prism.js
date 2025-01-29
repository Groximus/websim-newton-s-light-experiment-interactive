export class Prism {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = 80;
    this.angle = Math.PI / 4;
  }
  
  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    
    // Draw prism
    ctx.beginPath();
    ctx.moveTo(-this.size/2, -this.size/2);
    ctx.lineTo(this.size/2, 0);
    ctx.lineTo(-this.size/2, this.size/2);
    ctx.closePath();
    
    // Create gradient for glass effect
    const gradient = ctx.createLinearGradient(
      -this.size/2, 0,
      this.size/2, 0
    );
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.1)');
    gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.2)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0.1)');
    
    ctx.fillStyle = gradient;
    ctx.fill();
    
    // Draw outline
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.restore();
  }
  
  checkCollision(particle) {
    // Simple distance-based collision detection
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    return distance < this.size && !particle.isRefracted;
  }
  
  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < this.size) {
      document.body.style.cursor = 'move';
      return true;
    }
    document.body.style.cursor = 'default';
    return false;
  }
  
  reset() {
    this.x = canvas.width / 2;
    this.y = canvas.height / 2;
    this.angle = Math.PI / 4;
  }
}