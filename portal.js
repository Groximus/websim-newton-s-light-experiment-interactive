export class Portal {
  constructor(x, y, type = 'blue') {
    this.x = x;
    this.y = y;
    this.radius = 40;
    this.angle = 0;
    this.type = type; // 'blue' or 'orange'
    this.attachedTo = null;
    this.portalPartner = null;
    this.particleBuffer = [];
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle * Math.PI / 180);

    // Draw portal ring
    const gradient = ctx.createRadialGradient(0, 0, this.radius * 0.8, 0, 0, this.radius);
    if (this.type === 'blue') {
      gradient.addColorStop(0, 'rgba(0, 150, 255, 0.1)');
      gradient.addColorStop(1, 'rgba(0, 150, 255, 0.8)');
    } else {
      gradient.addColorStop(0, 'rgba(255, 150, 0, 0.1)');
      gradient.addColorStop(1, 'rgba(255, 150, 0, 0.8)');
    }

    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw swirling effect
    const time = performance.now() / 1000;
    const spirals = 3;
    ctx.beginPath();
    for (let i = 0; i < 360; i += 5) {
      const angle = (i + time * 100) * Math.PI / 180;
      const radiusOffset = ((i + time * 100) % 360) / 360;
      const r = this.radius * (0.3 + 0.7 * radiusOffset);
      const x = r * Math.cos(angle);
      const y = r * Math.sin(angle);
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.strokeStyle = this.type === 'blue' ? 'rgba(100, 200, 255, 0.5)' : 'rgba(255, 180, 100, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();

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

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= this.radius;
  }

  checkParticleCollision(particle) {
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance <= this.radius) {
      // Calculate angle between particle and portal center
      const angle = Math.atan2(dy, dx);
      
      // Calculate pull strength based on distance (stronger near center)
      const pullStrength = 0.2 * (1 - distance / this.radius);
      
      // Apply inward force
      particle.velocity.x += -dx / distance * pullStrength;
      particle.velocity.y += -dy / distance * pullStrength;

      // If particle is very close to center and we have a partner portal, teleport it
      if (distance < 5 && this.portalPartner) {
        this.teleportParticle(particle);
        return true;
      }
    }
    return false;
  }

  teleportParticle(particle) {
    if (!this.portalPartner) return;

    // Store original speed
    const speed = Math.sqrt(
      particle.velocity.x * particle.velocity.x + 
      particle.velocity.y * particle.velocity.y
    );

    // Random exit angle from partner portal
    const exitAngle = Math.random() * Math.PI * 2;

    // Set new position slightly away from partner portal center
    particle.x = this.portalPartner.x + Math.cos(exitAngle) * 10;
    particle.y = this.portalPartner.y + Math.sin(exitAngle) * 10;

    // Set new velocity direction outward from partner portal
    particle.velocity.x = Math.cos(exitAngle) * speed;
    particle.velocity.y = Math.sin(exitAngle) * speed;
  }
}