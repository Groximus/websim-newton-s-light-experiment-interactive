export class Prism {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = 80;
    this.angle = Math.PI / 4;
    this.color = 'white';
    this.touchedMagnifyingGlass = false;
    this.isRefracted = false;
    this.speed = 1.0;
    this.velocity = { x: 0, y: 0 };
    this.attachedTo = null;
    // Store vertices for collision detection
    this.updateVertices();
  }
  
  updateVertices() {
    const cos = Math.cos(this.angle);
    const sin = Math.sin(this.angle);
    
    // Calculate vertices in local space
    const v1x = -this.size/2;
    const v1y = -this.size/2;
    const v2x = this.size/2;
    const v2y = 0;
    const v3x = -this.size/2;
    const v3y = this.size/2;
    
    // Transform vertices to world space
    this.vertices = [
      {
        x: this.x + (v1x * cos - v1y * sin),
        y: this.y + (v1x * sin + v1y * cos)
      },
      {
        x: this.x + (v2x * cos - v2y * sin),
        y: this.y + (v2x * sin + v2y * cos)
      },
      {
        x: this.x + (v3x * cos - v3y * sin),
        y: this.y + (v3x * sin + v3y * cos)
      }
    ];
  }
  
  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    
    // Draw prism
    ctx.beginPath();
    ctx.moveTo(-this.size/2, -this.size/2);
    ctx.lineTo(this.size/2, 0);
    ctx.lineTo(-this.size/2, this.size/2);
    ctx.closePath();
    
    // Create gradient for glass effect
    const gradient = ctx.createLinearGradient(
      -this.size/2, 0,
      this.size/2, 0
    );
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.1)');
    gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.2)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0.1)');
    
    ctx.fillStyle = gradient;
    ctx.fill();
    
    // Draw outline
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw 'place for socket' if not hidden
    if (!window.hideConnections) {
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 0, 0, 0.5)'; // Transparent red circle
      ctx.fill();
    }

    ctx.restore();
    
    // Update vertices after any position/rotation changes
    this.updateVertices();
  }
  
  checkCollision(particle) {
    if (particle.isRefracted) return false;
    
    // Point in triangle collision detection using barycentric coordinates
    const p1 = this.vertices[0];
    const p2 = this.vertices[1];
    const p3 = this.vertices[2];
    
    const area = 0.5 * (-p2.y * p3.x + p1.y * (-p2.x + p3.x) + p1.x * (p2.y - p3.y) + p2.x * p3.y);
    const s = 1 / (2 * area) * (p1.y * p3.x - p1.x * p3.y + (p3.y - p1.y) * particle.x + (p1.x - p3.x) * particle.y);
    const t = 1 / (2 * area) * (p1.x * p2.y - p1.y * p2.x + (p1.y - p2.y) * particle.x + (p2.x - p1.x) * particle.y);
    
    return s >= 0 && t >= 0 && (1 - s - t) >= 0;
  }
  
  containsPoint(x, y) {
    // Transform point to prism's local space
    const dx = x - this.x;
    const dy = y - this.y;
    
    // Rotate point around prism center
    const cos = Math.cos(-this.angle);
    const sin = Math.sin(-this.angle);
    
    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;
    
    // Check if point is within triangle bounds with a small buffer for easier grabbing
    const buffer = 10;  // pixels
    
    // Use the same triangle test but with buffered size
    const points = [
      { x: -this.size/2 - buffer, y: -this.size/2 - buffer },
      { x: this.size/2 + buffer, y: 0 },
      { x: -this.size/2 - buffer, y: this.size/2 + buffer }
    ];
    
    return this.pointInTriangle(localX, localY, points[0], points[1], points[2]);
  }

  pointInTriangle(px, py, p1, p2, p3) {
    const area = 0.5 * (-p2.y * p3.x + p1.y * (-p2.x + p3.x) + p1.x * (p2.y - p3.y) + p2.x * p3.y);
    const s = 1 / (2 * area) * (p1.y * p3.x - p1.x * p3.y + (p3.y - p1.y) * px + (p1.x - p3.x) * py);
    const t = 1 / (2 * area) * (p1.x * p2.y - p1.y * p2.x + (p1.y - p2.y) * px + (p2.x - p1.x) * py);
    
    return s >= 0 && t >= 0 && (1 - s - t) >= 0;
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }

  reset() {
    this.x = canvas.width / 2;
    this.y = canvas.height / 2;
    this.angle = Math.PI / 4;
    this.updateVertices();
  }

  refract(prismAngle) {
    // Check if particle is either white light from source or white light from magnifying glass
    if ((this.isRefracted) || 
        !(this.color === 'white' || 
          (this.color === '#FFFFFF' && this.touchedMagnifyingGlass))) return;

    this.isRefracted = true;

    const referenceAngle = -0.032; // Cyan as reference (middle color)
    const multiplier = (typeof window !== 'undefined' && window.angleDifferentiation) || 1.0;

    const colors = [
      { name: 'Red',    hex: '#FF0000', wavelength: 700, refractionIndex: 1.0515,  baseAngle: -0.0580, gravity: 0.001 },
      { name: 'Orange', hex: '#FF7F00', wavelength: 620, refractionIndex: 1.0516,  baseAngle: -0.0514, gravity: 0.0010002 },
      { name: 'Yellow', hex: '#FFFF00', wavelength: 580, refractionIndex: 1.0517,  baseAngle: -0.0449, gravity: 0.001004 },
      { name: 'Green',  hex: '#00FF00', wavelength: 530, refractionIndex: 1.0518,  baseAngle: -0.0383, gravity: 0.001006 },
      { name: 'Cyan',   hex: '#00FFFF', wavelength: 490, refractionIndex: 1.05185, baseAngle: -0.0317, gravity: 0.001007 },
      { name: 'Blue',   hex: '#0000FF', wavelength: 470, refractionIndex: 1.0519,  baseAngle: -0.0251, gravity: 0.001008 },
      { name: 'Indigo', hex: '#4B0082', wavelength: 420, refractionIndex: 1.0520,  baseAngle: -0.0186, gravity: 0.001010 },
      { name: 'Violet', hex: '#8B00FF', wavelength: 400, refractionIndex: 1.0521,  baseAngle: -0.0120, gravity: 0.001012 }
    ];

    if (typeof window !== 'undefined' && window.enableInfrared) {
      colors.push({
        name: 'Infrared',
        hex: '#000000',
        wavelength: 800,
        refractionIndex: 1.0514,
        baseAngle: -0.066,
        gravity: 0.001
      });
    }

    if (typeof window !== 'undefined' && window.enableUltraviolet) {
      colors.push({
        name: 'Ultraviolet',
        hex: '#000000',
        wavelength: 300,
        refractionIndex: 1.0523,
        baseAngle: 0.0240,
        gravity: 0.001
      });
    }

    // Apply angle differentiation multiplier
    colors.forEach(color => {
      const diff = color.baseAngle - referenceAngle;
      color.angle = referenceAngle + (diff * multiplier);
    });

    // Rotate the order of colors to ensure fair distribution when limits are hit
    const offset = ColorParticle.decompositionOffset % colors.length;
    const rotatedColors = [...colors.slice(offset), ...colors.slice(0, offset)];
    ColorParticle.decompositionOffset++;

    const clonedParticles = [];
    rotatedColors.forEach((colorInfo) => {
      const clonedParticle = new ColorParticle(this.x, this.y, colorInfo.hex, this.speed);
      clonedParticle.wavelength = colorInfo.wavelength;
      clonedParticle.isRefracted = true;
      clonedParticle.gravity = colorInfo.gravity;

      const incidentAngle = Math.atan2(this.velocity.y, this.velocity.x);
      const n1 = 1.0;  
      const n2 = colorInfo.refractionIndex;

      const theta1 = incidentAngle - prismAngle;
      const ratio = (n1 * Math.sin(theta1)) / n2;
      const theta2 = Math.asin(Math.max(-1, Math.min(1, ratio)));

      const finalAngle = prismAngle + theta2 + colorInfo.angle;

      clonedParticle.momentum.x = this.velocity.x;
      clonedParticle.momentum.y = this.velocity.y;

      clonedParticle.velocity.x = this.speed * Math.cos(finalAngle);
      clonedParticle.velocity.y = this.speed * Math.sin(finalAngle);

      clonedParticles.push(clonedParticle);
    });

    return clonedParticles;
  }
}