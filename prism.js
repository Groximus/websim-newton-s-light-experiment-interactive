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
    // Transform particle position to prism's local coordinate system
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    return distance < this.size && !particle.isRefracted;
  }
  
  containsPoint(x, y) {
    // Transform point to prism's local coordinate system
    const dx = x - this.x;
    const dy = y - this.y;
    
    // Rotate the point based on prism angle
    const cos = Math.cos(-this.angle);
    const sin = Math.sin(-this.angle);
    const rotatedX = dx * cos - dy * sin;
    const rotatedY = dx * sin + dy * cos;
    
    // Define prism triangle vertices
    const vertices = [
      { x: -this.size/2, y: -this.size/2 },
      { x: this.size/2, y: 0 },
      { x: -this.size/2, y: this.size/2 }
    ];
    
    // Check if point is inside triangle using barycentric coordinates
    let d1 = sign(rotatedX, rotatedY, vertices[0].x, vertices[0].y, vertices[1].x, vertices[1].y);
    let d2 = sign(rotatedX, rotatedY, vertices[1].x, vertices[1].y, vertices[2].x, vertices[2].y);
    let d3 = sign(rotatedX, rotatedY, vertices[2].x, vertices[2].y, vertices[0].x, vertices[0].y);

    let hasNeg = (d1 < 0) || (d2 < 0) || (d3 < 0);
    let hasPos = (d1 > 0) || (d2 > 0) || (d3 > 0);

    return !(hasNeg && hasPos);
  }
  
  reset() {
    this.x = canvas.width / 2;
    this.y = canvas.height / 2;
    this.angle = Math.PI / 4;
  }
}

// Helper function for point in triangle calculation
function sign(x1, y1, x2, y2, x3, y3) {
  return (x1 - x3) * (y2 - y3) - (x2 - x3) * (y1 - y3);
}