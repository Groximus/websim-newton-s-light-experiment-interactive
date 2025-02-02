export class WaterTube {
  constructor(x, y, width = 80, height = 200) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.angle = 0;
    this.slowdownFactor = 0.3; // Particles move at 30% speed inside tube
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle * Math.PI / 180);
    
    // Draw tube walls
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-this.width/2, -this.height/2, this.width, this.height);
    
    // Draw water effect
    const gradient = ctx.createLinearGradient(
      -this.width/2, 0,
      this.width/2, 0
    );
    gradient.addColorStop(0, 'rgba(0, 127, 255, 0.1)');
    gradient.addColorStop(0.5, 'rgba(0, 127, 255, 0.2)');
    gradient.addColorStop(1, 'rgba(0, 127, 255, 0.1)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
    
    ctx.restore();
  }

  checkCollision(particle) {
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    
    const angle = -this.angle * Math.PI / 180;
    const rotatedX = dx * Math.cos(angle) - dy * Math.sin(angle);
    const rotatedY = dx * Math.sin(angle) + dy * Math.cos(angle);
    
    return (
      rotatedX >= -this.width/2 &&
      rotatedX <= this.width/2 &&
      rotatedY >= -this.height/2 &&
      rotatedY <= this.height/2
    );
  }

  handleParticle(particle) {
    if (this.checkCollision(particle)) {
      if (!particle.inWater) {
        particle.originalSpeed = particle.speed;
        particle.speed *= this.slowdownFactor;
        particle.inWater = true;
      }
    } else if (particle.inWater) {
      particle.speed = particle.originalSpeed;
      particle.inWater = false;
    }
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    
    const angle = -this.angle * Math.PI / 180;
    const rotatedX = dx * Math.cos(angle) - dy * Math.sin(angle);
    const rotatedY = dx * Math.sin(angle) + dy * Math.cos(angle);
    
    return (
      rotatedX >= -this.width/2 &&
      rotatedX <= this.width/2 &&
      rotatedY >= -this.height/2 &&
      rotatedY <= this.height/2
    );
  }
}