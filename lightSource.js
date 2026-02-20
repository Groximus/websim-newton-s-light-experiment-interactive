export class LightSource {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 20;
    this.angle = 360;
    this.color = 'white'; 
    this.attachedTo = null;  
  }
  
  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);
    
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#FFD700';
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(this.radius, 0);
    ctx.lineTo(this.radius * 2, 0);
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 3;
    ctx.stroke();
    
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
    
    // Draw 'place for socket' if not hidden
    if (!window.hideConnections) {
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 0, 0, 0.5)'; 
      ctx.fill();
    }

    ctx.restore();
  }
  
  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }
}