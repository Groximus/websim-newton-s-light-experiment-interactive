export class Portal {
  constructor(x, y, color = '#0088FF', isEntrance = true, radius = 40) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.isEntrance = isEntrance;
    this.radius = radius;
    this.angle = 0;
    this.spinSpeed = 2;
    this.attachedTo = null;
    this.linkedPortal = null;
    this.particlesInTransit = new Set();
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // Draw outer ring
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Draw inner spiral
    const spiralArms = 3;
    const maxRotations = 2;
    ctx.beginPath();
    for (let i = 0; i <= 360 * maxRotations; i++) {
      const angle = (i * Math.PI) / 180;
      const radius = ((this.radius - 10) * (360 * maxRotations - i)) / (360 * maxRotations);
      const x = Math.cos(angle * spiralArms) * radius;
      const y = Math.sin(angle * spiralArms) * radius;
      
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw glowing center
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.radius / 2);
    gradient.addColorStop(0, `${this.color}88`);
    gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius / 2, 0, Math.PI * 2);
    ctx.fill();

    // Draw 'place for socket' if not hidden
    if (!window.hideConnections) {
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
      ctx.fill();
    }

    ctx.restore();

    // Update rotation
    this.angle += this.spinSpeed * 0.02;
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= this.radius;
  }

  update(particles) {
    particles.forEach(particle => {
      if (this.particlesInTransit.has(particle)) return;

      const dx = particle.x - this.x;
      const dy = particle.y - this.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance <= this.radius && this.isEntrance) {
        // Pull particle towards center
        const pullStrength = 0.1;
        const angle = Math.atan2(dy, dx);
        
        particle.velocity.x -= Math.cos(angle) * pullStrength * particle.speed;
        particle.velocity.y -= Math.sin(angle) * pullStrength * particle.speed;

        // When particle reaches center, teleport it
        if (distance < 5 && this.linkedPortal) {
          this.particlesInTransit.add(particle);
          particle.x = this.linkedPortal.x;
          particle.y = this.linkedPortal.y;
          
          // Maintain velocity direction but adjust speed
          const currentSpeed = Math.sqrt(
            particle.velocity.x * particle.velocity.x + 
            particle.velocity.y * particle.velocity.y
          );
          particle.velocity.x = (particle.velocity.x / currentSpeed) * particle.speed;
          particle.velocity.y = (particle.velocity.y / currentSpeed) * particle.speed;

          // Remove from transit after a short delay
          setTimeout(() => {
            this.particlesInTransit.delete(particle);
          }, 100);
        }
      }
    });
  }
}

export class BluePortal extends Portal {
  constructor(x, y) {
    super(x, y, '#0088FF', true);
  }
}

export class OrangePortal extends Portal {
  constructor(x, y) {
    super(x, y, '#FF8800', false);
  }
}