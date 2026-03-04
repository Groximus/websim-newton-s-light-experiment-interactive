import { ColorParticle } from './colorParticle.js';

export class RectangularMirror {
  constructor(x, y, width = 40, height = 200) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.angle = 0;
    this.attachedTo = null; 
    this.decomposesWhite = true;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle * Math.PI / 180);
    
    // Draw mirror
    ctx.beginPath();
    ctx.rect(-this.width/2, -this.height/2, this.width, this.height);
    
    const gradient = ctx.createLinearGradient(
      -this.width/2, 0,
      this.width/2, 0
    );
    gradient.addColorStop(0, 'rgba(200, 200, 200, 0.6)');
    gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.8)');
    gradient.addColorStop(1, 'rgba(200, 200, 200, 0.6)');

    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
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
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }

  checkCollision(particle) {
    // Transform particle position to mirror's local space
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    
    const angle = -this.angle * Math.PI / 180;
    const rotatedX = dx * Math.cos(angle) - dy * Math.sin(angle);
    const rotatedY = dx * Math.sin(angle) + dy * Math.cos(angle);
    
    return (
      rotatedX >= -this.width/2 &&
      rotatedX <= this.width/2 &&
      rotatedY >= -this.height/2 &&
      rotatedY <= this.height/2
    );
  }

  reflect(particle) {
    if (this.decomposesWhite &&
        ((particle.color === 'white' && !particle.isRefracted) || 
         (particle.color === '#FFFFFF' && particle.touchedMagnifyingGlass))) {
      // Decompose white light into spectrum
      const referenceAngle = -0.032; // Cyan as reference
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

    // Calculate mirror normal in world space
    const mirrorAngleRad = this.angle * Math.PI / 180;
    const normalX = Math.cos(mirrorAngleRad);
    const normalY = Math.sin(mirrorAngleRad);

    // Calculate incident vector components
    const incidentX = particle.velocity.x;
    const incidentY = particle.velocity.y;
    
    // Calculate dot product of incident vector and normal
    const dot = incidentX * normalX + incidentY * normalY;

    // Calculate reflection vector using the formula: R = I - 2(I·N)N
    // where I is incident vector, N is normal vector, and R is reflection vector
    particle.velocity.x = incidentX - 2 * dot * normalX;
    particle.velocity.y = incidentY - 2 * dot * normalY;

    // Add small random perturbation to simulate surface imperfection (0.5% variation)
    const perturbation = 0.005;
    particle.velocity.x *= 1 + (Math.random() * 2 - 1) * perturbation;
    particle.velocity.y *= 1 + (Math.random() * 2 - 1) * perturbation;

    // Normalize velocity to maintain constant speed
    const speed = Math.sqrt(particle.velocity.x * particle.velocity.x + particle.velocity.y * particle.velocity.y);
    if (speed > 0) {
      particle.velocity.x = (particle.velocity.x / speed) * particle.speed;
      particle.velocity.y = (particle.velocity.y / speed) * particle.speed;
    }

    return { decompose: false };
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    
    const angle = -this.angle * Math.PI / 180;
    const rotatedX = dx * Math.cos(angle) - dy * Math.sin(angle);
    const rotatedY = dx * Math.sin(angle) + dy * Math.cos(angle);
    
    return (
      rotatedX >= -this.width/2 &&
      rotatedX <= this.width/2 &&
      rotatedY >= -this.height/2 &&
      rotatedY <= this.height/2
    );
  }
}