export class LightSource {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 10; // Reduced from 20 to 10 to make the light source half as tall
  }
  
  draw(ctx) {
    // Draw light source
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#FFD700';
    ctx.fill();
    
    // Draw glow effect
    const gradient = ctx.createRadialGradient(
      this.x, this.y, this.radius,
      this.x, this.y, this.radius * 2
    );
    gradient.addColorStop(0, 'rgba(255, 215, 0, 0.3)');
    gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
    
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius * 2, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
  }
}