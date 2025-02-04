export class LightSource {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 20;
    this.angle = 0;
    this.height = 45; // Default height
  }
  
  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle * Math.PI / 180);  
    
    // Draw central light source
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#FFD700';
    ctx.fill();
    
    // Draw emission area indication
    ctx.beginPath();
    ctx.moveTo(-this.height/2, this.radius);
    ctx.lineTo(this.height/2, this.radius);
    ctx.strokeStyle = 'rgba(255, 215, 0, 0.3)';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // Draw glow effect
    const gradient = ctx.createRadialGradient(
      0, 0, this.radius,
      0, 0, this.radius * 2
    );
    gradient.addColorStop(0, 'rgba(255, 215, 0, 0.3)');
    gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
    
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 2, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    
    ctx.restore();
  }
}