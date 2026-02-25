export class PhotoSensor {
  constructor(x, y, radius = 60) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0;
    this.particleCount = 0;
    this.attachedTo = null;

    // Color handling
    this.defaultColor = '#64C8FF'; // current cyan-ish default
    this.currentColor = this.defaultColor;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    // Draw outer circle
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(100, 200, 255, 0.6)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw semi-transparent fill based on averaged color
    ctx.fillStyle = this.colorToRgba(this.currentColor, 0.12);
    ctx.fill();

    // Draw particle count text
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.font = '20px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.particleCount.toString(), 0, 0);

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

  updateParticleCount(particles) {
    let count = 0;
    let totalR = 0;
    let totalG = 0;
    let totalB = 0;

    particles.forEach(particle => {
      if (this.containsPoint(particle.x, particle.y)) {
        count++;
        const { r, g, b } = this.colorStringToRgb(particle.color);
        totalR += r;
        totalG += g;
        totalB += b;
      }
    });

    this.particleCount = count;

    if (count > 0) {
      const avgR = Math.round(totalR / count);
      const avgG = Math.round(totalG / count);
      const avgB = Math.round(totalB / count);
      this.currentColor = this.rgbToHex(avgR, avgG, avgB);
    } else {
      // No particles: keep / revert to default color
      this.currentColor = this.defaultColor;
    }
  }

  colorStringToRgb(color) {
    if (!color) {
      return { r: 100, g: 200, b: 255 };
    }

    const c = String(color).toLowerCase();

    // Handle named white used elsewhere in the sim
    if (c === 'white') {
      return { r: 255, g: 255, b: 255 };
    }

    // Handle hex colors like "#FF0000"
    if (c[0] === '#' && (c.length === 7 || c.length === 4)) {
      let hex = c.slice(1);
      if (hex.length === 3) {
        hex = hex.split('').map(ch => ch + ch).join('');
      }
      const intVal = parseInt(hex, 16);
      const r = (intVal >> 16) & 255;
      const g = (intVal >> 8) & 255;
      const b = intVal & 255;
      return { r, g, b };
    }

    // Fallback to default cyan-ish
    return { r: 100, g: 200, b: 255 };
  }

  colorToRgba(color, alpha) {
    const { r, g, b } = this.colorStringToRgb(color);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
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
    const v = Math.max(0, Math.min(255, c | 0));
    const hex = v.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= this.radius;
  }
}