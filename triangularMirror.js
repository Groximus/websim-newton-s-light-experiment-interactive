import { ColorParticle } from './colorParticle.js';

export class TriangularMirror {
  constructor(x, y, size = 100) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.angle = 0;
    this.attachedTo = null;
    this.decomposesWhite = true;
    this.updateVertices();
  }

  updateVertices() {
    const halfSize = this.size / 2;
    const height = (this.size * Math.sqrt(3)) / 2;
    const angleRad = (this.angle * Math.PI) / 180;
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);

    const localVertices = [
      { x: 0, y: -((2 * height) / 3) }, // top
      { x: -halfSize, y: height / 3 },  // bottom left
      { x: halfSize, y: height / 3 }    // bottom right
    ];

    this.vertices = localVertices.map((v) => ({
      x: this.x + (v.x * cos - v.y * sin),
      y: this.y + (v.x * sin + v.y * cos)
    }));
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    const height = (this.size * Math.sqrt(3)) / 2;

    ctx.beginPath();
    ctx.moveTo(0, -((2 * height) / 3));
    ctx.lineTo(-this.size / 2, height / 3);
    ctx.lineTo(this.size / 2, height / 3);
    ctx.closePath();

    const gradient = ctx.createLinearGradient(-this.size / 2, 0, this.size / 2, 0);
    gradient.addColorStop(0, 'rgba(200, 200, 200, 0.6)');
    gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.8)');
    gradient.addColorStop(1, 'rgba(200, 200, 200, 0.6)');

    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (!window.hideConnections) {
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
      ctx.fill();
    }

    ctx.restore();
    this.updateVertices();
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }

  pointInTriangle(px, py, v1, v2, v3) {
    const area =
      0.5 *
      (-v2.y * v3.x +
        v1.y * (-v2.x + v3.x) +
        v1.x * (v2.y - v3.y) +
        v2.x * v3.y);
    const s =
      (1 / (2 * area)) *
      (v1.y * v3.x -
        v1.x * v3.y +
        (v3.y - v1.y) * px +
        (v1.x - v3.x) * py);
    const t =
      (1 / (2 * area)) *
      (v1.x * v2.y -
        v1.y * v2.x +
        (v1.y - v2.y) * px +
        (v2.x - v1.x) * py);

    return s >= 0 && t >= 0 && 1 - s - t >= 0;
  }

  checkCollision(particle) {
    const [v1, v2, v3] = this.vertices;
    return this.pointInTriangle(particle.x, particle.y, v1, v2, v3);
  }

  reflect(particle) {
    if (
      this.decomposesWhite &&
      ((particle.color === 'white' && !particle.isRefracted) ||
        (particle.color === '#FFFFFF' && particle.touchedMagnifyingGlass))
    ) {
      const referenceAngle = -0.032;
      const multiplier =
        (typeof window !== 'undefined' && window.angleDifferentiation) || 1.0;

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

      colors.forEach((color) => {
        const diff = color.baseAngle - referenceAngle;
        color.angle = referenceAngle + diff * multiplier;
      });

      // Rotate the order of colors to ensure fair distribution when limits are hit
      const offset = ColorParticle.decompositionOffset % colors.length;
      const rotatedColors = [...colors.slice(offset), ...colors.slice(0, offset)];
      ColorParticle.decompositionOffset++;

      return {
        decompose: true,
        colors: rotatedColors,
        position: { x: particle.x, y: particle.y },
        velocity: particle.velocity,
        speed: particle.speed,
        lastCentrifugeMultiplier: particle.lastCentrifugeMultiplier || 1.0,
        lastMagnifierMultiplier: particle.lastMagnifierMultiplier || 1.0
      };
    }

    // Regular reflection (no decomposition)
    const mirrorAngleRad = (this.angle * Math.PI) / 180;
    const normalX = Math.cos(mirrorAngleRad);
    const normalY = Math.sin(mirrorAngleRad);

    const incidentX = particle.velocity.x;
    const incidentY = particle.velocity.y;
    const dot = incidentX * normalX + incidentY * normalY;

    particle.velocity.x = incidentX - 2 * dot * normalX;
    particle.velocity.y = incidentY - 2 * dot * normalY;

    const perturbation = 0.005;
    particle.velocity.x *= 1 + (Math.random() * 2 - 1) * perturbation;
    particle.velocity.y *= 1 + (Math.random() * 2 - 1) * perturbation;

    const speed = Math.sqrt(
      particle.velocity.x * particle.velocity.x +
        particle.velocity.y * particle.velocity.y
    );
    if (speed > 0) {
      particle.velocity.x = (particle.velocity.x / speed) * particle.speed;
      particle.velocity.y = (particle.velocity.y / speed) * particle.speed;
    }

    return { decompose: false };
  }

  containsPoint(x, y) {
    const buffer = 10;
    const bufferSize = this.size + buffer * 2;
    const height = (bufferSize * Math.sqrt(3)) / 2;

    const dx = x - this.x;
    const dy = y - this.y;

    const angleRad = (-this.angle * Math.PI) / 180;
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);
    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    const v1 = { x: 0, y: -((2 * height) / 3) };
    const v2 = { x: -bufferSize / 2, y: height / 3 };
    const v3 = { x: bufferSize / 2, y: height / 3 };

    return this.pointInTriangle(localX, localY, v1, v2, v3);
  }
}