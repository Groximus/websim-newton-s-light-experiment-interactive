export class Prism {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = 80;
    this.angle = Math.PI / 4;
    // Store vertices for collision detection
    this.updateVertices();
  }
  
  updateVertices() {
    const cos = Math.cos(this.angle);
    const sin = Math.sin(this.angle);
    
    // Calculate vertices in local space
    const v1x = -this.size/2;
    const v1y = -this.size/2;
    const v2x = this.size/2;
    const v2y = 0;
    const v3x = -this.size/2;
    const v3y = this.size/2;
    
    // Transform vertices to world space
    this.vertices = [
      {
        x: this.x + (v1x * cos - v1y * sin),
        y: this.y + (v1x * sin + v1y * cos)
      },
      {
        x: this.x + (v2x * cos - v2y * sin),
        y: this.y + (v2x * sin + v2y * cos)
      },
      {
        x: this.x + (v3x * cos - v3y * sin),
        y: this.y + (v3x * sin + v3y * cos)
      }
    ];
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
    
    // Update vertices after any position/rotation changes
    this.updateVertices();
  }
  
  checkCollision(particle) {
    if (particle.isRefracted) return false;
    
    // Point in triangle collision detection using barycentric coordinates
    const p1 = this.vertices[0];
    const p2 = this.vertices[1];
    const p3 = this.vertices[2];
    
    const area = 0.5 * (-p2.y * p3.x + p1.y * (-p2.x + p3.x) + p1.x * (p2.y - p3.y) + p2.x * p3.y);
    const s = 1 / (2 * area) * (p1.y * p3.x - p1.x * p3.y + (p3.y - p1.y) * particle.x + (p1.x - p3.x) * particle.y);
    const t = 1 / (2 * area) * (p1.x * p2.y - p1.y * p2.x + (p1.y - p2.y) * particle.x + (p2.x - p1.x) * particle.y);
    
    return s >= 0 && t >= 0 && (1 - s - t) >= 0;
  }
  
  containsPoint(x, y) {
    // Use the same point in triangle test for dragging
    const p1 = this.vertices[0];
    const p2 = this.vertices[1];
    const p3 = this.vertices[2];
    
    const area = 0.5 * (-p2.y * p3.x + p1.y * (-p2.x + p3.x) + p1.x * (p2.y - p3.y) + p2.x * p3.y);
    const s = 1 / (2 * area) * (p1.y * p3.x - p1.x * p3.y + (p3.y - p1.y) * x + (p1.x - p3.x) * y);
    const t = 1 / (2 * area) * (p1.x * p2.y - p1.y * p2.x + (p1.y - p2.y) * x + (p2.x - p1.x) * y);
    
    return s >= 0 && t >= 0 && (1 - s - t) >= 0;
  }
  
  reset() {
    this.x = canvas.width / 2;
    this.y = canvas.height / 2;
    this.angle = Math.PI / 4;
    this.updateVertices();
  }
}