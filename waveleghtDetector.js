export class WavelengthDetector {
  constructor(x, y, radius = 60) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0;
    this.attachedTo = null;
    this.averageWavelength = null;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    // Outer circle border (similar style to magnifying glass)
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Transparent interior with subtle glow
    const gradient = ctx.createRadialGradient(
      0, 0, this.radius * 0.3,
      0, 0, this.radius
    );
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.10)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0.00)');
    ctx.fillStyle = gradient;
    ctx.fill();

    // Socket marker
    if (!window.hideConnections) {
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
      ctx.fill();
    }

    // Average wavelength text
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const text = this.averageWavelength != null
      ? `${Math.round(this.averageWavelength)} nm`
      : '--';
    ctx.fillText(text, 0, 0);

    ctx.restore();
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= this.radius + 10;
  }

  updateAverage(particles) {
    let count = 0;
    let totalWl = 0;

    particles.forEach((p) => {
      const dx = p.x - this.x;
      const dy = p.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= this.radius) {
        // Ignore white particles when computing average wavelength
        const colorStr = String(p.color || '').toLowerCase();
        if (colorStr === 'white' || colorStr === '#ffffff') {
          return;
        }

        const wl = (p.wavelength !== undefined) ? p.wavelength : this.getApproxWavelength(p.color);
        // If wavelength couldn't be determined, skip the particle
        if (wl == null || !isFinite(wl)) return;

        totalWl += wl;
        count++;
      }
    });

    if (count > 0) {
      this.averageWavelength = totalWl / count;
    } else {
      this.averageWavelength = null;
    }
  }

  getApproxWavelength(color) {
    if (!color) return 550;
    const c = String(color).toLowerCase();

    const map = {
      '#ff0000': 700,
      '#ff7f00': 620,
      '#ffff00': 580,
      '#00ff00': 530,
      '#00ffff': 490,
      '#0000ff': 470,
      '#4b0082': 420,
      '#8b00ff': 400,
      '#ffffff': 550,
      'white': 550,
      '#000000': 800,
      'black': 800,
      'infrared': 800
    };
    if (map[c] !== undefined) return map[c];

    const { r, g, b } = this.hexToRgbSafe(color);
    const total = r + g + b;
    const sum = total || 1;
    const rRatio = r / sum;
    const gRatio = g / sum;
    const bRatio = b / sum;

    // Detect infrared transition: dark-red colors map to 700-800nm
    if (rRatio > 0.8 && r < 255) {
      return 800 - (r / 255) * 100;
    }

    return (
      rRatio * 700 +
      gRatio * 530 +
      bRatio * 470
    );
  }

  hexToRgbSafe(hex) {
    let c = (hex || '').replace('#', '');
    if (c.length === 3) {
      c = c.split('').map(ch => ch + ch).join('');
    }
    if (c.length !== 6 || /[^0-9a-f]/i.test(c)) {
      return { r: 255, g: 255, b: 255 };
    }
    const bigint = parseInt(c, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    return { r, g, b };
  }
}