export class MagnifyingGlass {
  constructor(x, y, radius = 60) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0;
    this.particles = [];
    this.lastCleanup = Date.now();
    this.combinedColor = '#FFFFFF';
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle * Math.PI / 180);
    
    // Draw glass effect
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    
    // Create gradient for glass effect
    const gradient = ctx.createRadialGradient(
      -this.radius/3, -this.radius/3, 0,
      0, 0, this.radius
    );
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
    gradient.addColorStop(0.8, 'rgba(255, 255, 255, 0.1)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0.2)');
    
    ctx.fillStyle = gradient;
    ctx.fill();
    
    // Draw rim
    ctx.strokeStyle = 'rgba(200, 200, 200, 0.8)';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // Draw handle
    ctx.beginPath();
    ctx.moveTo(this.radius * 0.7, this.radius * 0.7);
    ctx.lineTo(this.radius * 1.4, this.radius * 1.4);
    ctx.strokeStyle = 'rgba(180, 180, 180, 0.8)';
    ctx.lineWidth = 8;
    ctx.stroke();
    
    // Draw combined color effect in center
    if (this.particles.length > 0) {
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = this.combinedColor;
      ctx.globalAlpha = 0.3;
      ctx.fill();
    }
    
    ctx.restore();
  }

  checkCollision(particle) {
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= this.radius;
  }

  // Convert hex color to RGB
  hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  }

  // Convert RGB to hex
  rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(x => {
      const hex = Math.round(x).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    }).join('');
  }

  updateCombinedColor() {
    // Clean up old particles
    const now = Date.now();
    if (now - this.lastCleanup > 1000) {
      this.particles = this.particles.filter(p => now - p.timestamp < 1000);
      this.lastCleanup = now;
    }

    if (this.particles.length === 0) {
      this.combinedColor = '#FFFFFF';
      return;
    }

    // Average all particle colors
    let totalR = 0, totalG = 0, totalB = 0;
    this.particles.forEach(particle => {
      const rgb = this.hexToRgb(particle.color);
      if (rgb) {
        totalR += rgb.r;
        totalG += rgb.g;
        totalB += rgb.b;
      }
    });

    const avgR = totalR / this.particles.length;
    const avgG = totalG / this.particles.length;
    const avgB = totalB / this.particles.length;

    this.combinedColor = this.rgbToHex(avgR, avgG, avgB);
  }

  reflect(particle) {
    // Store particle color for combination effect
    this.particles.push({
      color: particle.color,
      timestamp: Date.now()
    });
    this.updateCombinedColor();

    // Calculate reflection
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // Normal vector
    const nx = dx / distance;
    const ny = dy / distance;
    
    // Calculate reflection vector
    const dot = particle.velocity.x * nx + particle.velocity.y * ny;
    particle.velocity.x = particle.velocity.x - 2 * dot * nx;
    particle.velocity.y = particle.velocity.y - 2 * dot * ny;
    
    // Add slight magnification effect
    const magnification = 1.1;
    particle.velocity.x *= magnification;
    particle.velocity.y *= magnification;

    // Normalize to maintain constant speed
    const speed = Math.sqrt(particle.velocity.x * particle.velocity.x + particle.velocity.y * particle.velocity.y);
    particle.velocity.x = (particle.velocity.x / speed) * particle.speed;
    particle.velocity.y = (particle.velocity.y / speed) * particle.speed;

    return { decompose: false };
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= this.radius * 1.4; // Include handle in clickable area
  }
}