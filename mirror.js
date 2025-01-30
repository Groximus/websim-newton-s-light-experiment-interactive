export class MirrorDome {
  constructor(x, y, radius = 100) {
    this.x = x;
    this.y = y;
    this.radius = radius;
  }

  draw(ctx) {
    // Draw mirror dome
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, Math.PI, 0);
    
    // Create gradient for metallic effect
    const gradient = ctx.createLinearGradient(
      this.x - this.radius, this.y,
      this.x + this.radius, this.y
    );
    gradient.addColorStop(0, 'rgba(200, 200, 200, 0.6)');
    gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.8)');
    gradient.addColorStop(1, 'rgba(200, 200, 200, 0.6)');

    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw outline
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  checkCollision(particle) {
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // Check if particle is within radius and above the dome's center (semicircle)
    return distance <= this.radius && particle.y <= this.y;
  }

  reflect(particle) {
    // Calculate normal vector at point of impact
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // Normalize the normal vector
    const nx = dx / distance;
    const ny = dy / distance;

    // Calculate current velocity vector
    const vx = particle.velocity.x;
    const vy = particle.velocity.y;
    
    // Calculate dot product of velocity and normal
    const dot = vx * nx + vy * ny;
    
    // Calculate reflected velocity
    particle.velocity.x = vx - 2 * dot * nx;
    particle.velocity.y = vy - 2 * dot * ny;
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= this.radius && y <= this.y;
  }
}