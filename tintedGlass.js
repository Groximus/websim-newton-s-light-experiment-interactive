export class TintedGlass {
  constructor(x, y, width = 100, height = 200, angle = 0, color = 'white') {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.angle = angle;
    this.color = color;
    this.attachedTo = null; // For socket attachment
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    ctx.fillStyle = this.applyTransparency(this.color, 0.5);
    ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-this.width / 2, -this.height / 2, this.width, this.height);

    // Draw 'place for socket' if not hidden
    if (!window.hideConnections) {
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 0, 0, 0.5)'; // Transparent red circle
      ctx.fill();
    }

    ctx.restore();
  }

  applyTransparency(color, alpha) {
    const { r, g, b } = this.hexToRgb(color);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  hexToRgb(hex) {
    hex = hex.replace('#', '');

    if (hex.length === 3) {
      hex = hex.split('').map(c => c + c).join('');
    }

    const bigint = parseInt(hex, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;

    return { r, g, b };
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;

    const angle = -this.angle * Math.PI / 180;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    return (
      localX >= -this.width / 2 &&
      localX <= this.width / 2 &&
      localY >= -this.height / 2 &&
      localY <= this.height / 2
    );
  }

  checkCollision(particle) {
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;

    const angle = -this.angle * Math.PI / 180;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    return (
      localX >= -this.width / 2 &&
      localX <= this.width / 2 &&
      localY >= -this.height / 2 &&
      localY <= this.height / 2
    );
  }

  handleParticle(particle) {
    if (particle.color === 'white' || particle.color.toLowerCase() === '#ffffff') {
      particle.color = this.color;
      particle.isRefracted = true; // Mark as refracted to prevent re-refracting
    } else if (particle.color.toLowerCase() === this.color.toLowerCase()) {
      // Let it pass
    } else {
      // Absorb the particle
      particle.velocity.x = 0;
      particle.velocity.y = 0;
      particle.speed = 0;
      if (!particle.isFading) {
        particle.isFading = true;
        particle.fadeStartTime = performance.now();
      }
    }
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }
}