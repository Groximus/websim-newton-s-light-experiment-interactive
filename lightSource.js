export class LightSource {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 20;
    this.glowRadius = 40;
  }
  
  draw(ctx) {
    // Draw outer glow
    const outerGradient = ctx.createRadialGradient(
      this.x, this.y, this.radius,
      this.x, this.y, this.glowRadius
    );
    outerGradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
    outerGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.glowRadius, 0, Math.PI * 2);
    ctx.fillStyle = outerGradient;
    ctx.fill();
    
    // Draw inner glow
    const innerGradient = ctx.createRadialGradient(
      this.x, this.y, 0,
      this.x, this.y, this.radius
    );
    innerGradient.addColorStop(0, '#FFFFFF');
    innerGradient.addColorStop(0.7, '#FFD700');
    innerGradient.addColorStop(1, '#FFA500');
    
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = innerGradient;
    ctx.fill();
  }
}