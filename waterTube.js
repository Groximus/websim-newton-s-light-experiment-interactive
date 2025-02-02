export class WaterTube {
  constructor(x, y, width = 40, height = 200) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.angle = 0;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle * Math.PI / 180);
    
    // Draw tube border
    ctx.beginPath();
    ctx.rect(-this.width/2, -this.height/2, this.width, this.height);
    ctx.strokeStyle = 'rgba(100, 200, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Create water effect gradient
    const gradient = ctx.createLinearGradient(
      -this.width/2, 0,
      this.width/2, 0
    );
    gradient.addColorStop(0, 'rgba(100, 200, 255, 0.1)');
    gradient.addColorStop(0.5, 'rgba(100, 200, 255, 0.2)');
    gradient.addColorStop(1, 'rgba(100, 200, 255, 0.1)');
    
    ctx.fillStyle = gradient;
    ctx.fill();
    
    // Draw water wave effect
    ctx.beginPath();
    const waveAmplitude = 5;
    const waveFrequency = 0.1;
    const time = Date.now() * 0.001;
    
    ctx.moveTo(-this.width/2, -this.height/2);
    for (let y = -this.height/2; y <= this.height/2; y += 5) {
      const x = Math.sin((y * waveFrequency) + time) * waveAmplitude;
      ctx.lineTo(-this.width/2 + x, y);
    }
    for (let y = this.height/2; y >= -this.height/2; y -= 5) {
      const x = Math.sin((y * waveFrequency) + time) * waveAmplitude;
      ctx.lineTo(this.width/2 + x, y);
    }
    ctx.closePath();
    
    gradient.addColorStop(0, 'rgba(100, 200, 255, 0.05)');
    gradient.addColorStop(0.5, 'rgba(100, 200, 255, 0.1)');
    gradient.addColorStop(1, 'rgba(100, 200, 255, 0.05)');
    ctx.fillStyle = gradient;
    ctx.fill();
    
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