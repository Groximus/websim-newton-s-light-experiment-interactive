export class MagnifyingGlass {
  constructor(x, y, radius = 50) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0;
    this.touchedColors = []; // Array to store { color: string, timestamp: number }
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    // Draw outer circle
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw glass effect
    const gradient = ctx.createRadialGradient(0, 0, this.radius * 0.3, 0, 0, this.radius);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.restore();
  }

  checkCollision(particle) {
    // Don't check collision if particle has already interacted with magnifying glass
    if (particle.touchedMagnifyingGlass) {
      return false;
    }

    const dx = particle.x - this.x;
    const dy = particle.y - this.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    return distance <= this.radius;
  }

  handleParticle(particle) {
    // Mark the particle as having interacted with magnifying glass
    particle.touchedMagnifyingGlass = true;

    // Record the particle's color and the current timestamp
    const timestamp = performance.now();
    this.touchedColors.push({ color: particle.color, timestamp: timestamp });

    // Remove colors older than 200ms
    const recentTime = timestamp - 200;
    this.touchedColors = this.touchedColors.filter(entry => entry.timestamp >= recentTime);

    // Compute combined color
    const combinedColor = this.computeCombinedColor();

    // Set particle's color to the combined color
    particle.color = combinedColor;
  }

  computeCombinedColor() {
    if (this.touchedColors.length === 0) {
      return 'white'; // Default color if no colors have touched
    }

    // Sum up RGB values
    let totalR = 0;
    let totalG = 0;
    let totalB = 0;

    this.touchedColors.forEach(entry => {
      const { r, g, b } = this.hexToRgb(entry.color);
      totalR += r;
      totalG += g;
      totalB += b;
    });

    const count = this.touchedColors.length;

    // Compute average
    const avgR = Math.round(totalR / count);
    const avgG = Math.round(totalG / count);
    const avgB = Math.round(totalB / count);

    // Convert back to hex
    return this.rgbToHex(avgR, avgG, avgB);
  }

  hexToRgb(hex) {
    hex = hex.replace('#', '');

    // Handle shorthand hex colors
    if (hex.length === 3) {
      hex = hex.split('').map(c => c + c).join('');
    }

    const bigint = parseInt(hex, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;

    return { r, g, b };
  }

  rgbToHex(r, g, b) {
    return (
      '#' +
      this.componentToHex(r) +
      this.componentToHex(g) +
      this.componentToHex(b)
    );
  }

  componentToHex(c) {
    const hex = c.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }

  reflectParticle(particle) {
    // Calculate normal vector at collision point
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    const nx = dx / distance;
    const ny = dy / distance;

    // Incident vector
    const vx = particle.velocity.x;
    const vy = particle.velocity.y;

    // Dot product
    const dot = vx * nx + vy * ny;

    // Reflect the velocity
    particle.velocity.x = vx - 2 * dot * nx;
    particle.velocity.y = vy - 2 * dot * ny;
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    // Add a small buffer for easier grabbing
    return distance <= this.radius + 10;
  }
}