export class MirrorDome {
  constructor(x, y, radius = 100) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0; 
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle * Math.PI / 180);
    
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, Math.PI, 0);
    
    const gradient = ctx.createLinearGradient(
      -this.radius, 0,
      this.radius, 0
    );
    gradient.addColorStop(0, 'rgba(200, 200, 200, 0.6)');
    gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.8)');
    gradient.addColorStop(1, 'rgba(200, 200, 200, 0.6)');

    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.restore();
  }

  checkCollision(particle) {
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    
    const angle = -this.angle * Math.PI / 180;
    const rotatedX = dx * Math.cos(angle) - dy * Math.sin(angle);
    const rotatedY = dx * Math.sin(angle) + dy * Math.cos(angle);
    
    const distance = Math.sqrt(rotatedX * rotatedX + rotatedY * rotatedY);
    
    return distance <= this.radius && rotatedY <= 0;
  }

  reflect(particle) {
    if (particle.color === 'white' && !particle.isRefracted) {
      // Decompose white light into spectrum
      const colors = [
        { name: 'Red', hex: '#FF0000', wavelength: 700, refractionIndex: 1.0515, angle: -0.058, gravity: 0.001 },
        { name: 'Orange', hex: '#FF7F00', wavelength: 620, refractionIndex: 1.0516, angle: -0.050, gravity: 0.0010002 },
        { name: 'Yellow', hex: '#FFFF00', wavelength: 580, refractionIndex: 1.0517, angle: -0.042, gravity: 0.001004 },
        { name: 'Green', hex: '#00FF00', wavelength: 530, refractionIndex: 1.0518, angle: -0.036, gravity: 0.001006 },
        { name: 'Blue', hex: '#0000FF', wavelength: 470, refractionIndex: 1.0519, angle: -0.028, gravity: 0.001008 },
        { name: 'Indigo', hex: '#4B0082', wavelength: 420, refractionIndex: 1.0520, angle: -0.020, gravity: 0.001010 },
        { name: 'Violet', hex: '#8B00FF', wavelength: 400, refractionIndex: 1.0521, angle: -0.012, gravity: 0.001012 }
      ];
      
      return {
        decompose: true,
        colors: colors,
        position: { x: particle.x, y: particle.y },
        velocity: particle.velocity,
        speed: particle.speed
      };
    }

    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    
    const angle = -this.angle * Math.PI / 180;
    const rotatedX = dx * Math.cos(angle) - dy * Math.sin(angle);
    const rotatedY = dx * Math.sin(angle) + dy * Math.cos(angle);
    
    const distance = Math.sqrt(rotatedX * rotatedX + rotatedY * rotatedY);
    let nx = rotatedX / distance;
    let ny = rotatedY / distance;
    
    const worldNX = nx * Math.cos(-angle) - ny * Math.sin(-angle);
    const worldNY = nx * Math.sin(-angle) + ny * Math.cos(-angle);
    
    const vx = particle.velocity.x;
    const vy = particle.velocity.y;
    
    const dot = vx * worldNX + vy * worldNY;
    
    particle.velocity.x = vx - 2 * dot * worldNX;
    particle.velocity.y = vy - 2 * dot * worldNY;

    return { decompose: false };
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    
    const angle = -this.angle * Math.PI / 180;
    const rotatedX = dx * Math.cos(angle) - dy * Math.sin(angle);
    const rotatedY = dx * Math.sin(angle) + dy * Math.cos(angle);
    
    const distance = Math.sqrt(rotatedX * rotatedX + rotatedY * rotatedY);
    return distance <= this.radius && rotatedY <= 0;
  }
}

export class RectangularMirror {
  constructor(x, y, width = 20, height = 200) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.angle = 0;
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
    
    ctx.restore();
  }

  checkCollision(particle) {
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
    if (particle.color === 'white' && !particle.isRefracted) {
      // Decompose white light into spectrum
      const colors = [
        { name: 'Red', hex: '#FF0000', wavelength: 700, refractionIndex: 1.0515, angle: -0.058, gravity: 0.001 },
        { name: 'Orange', hex: '#FF7F00', wavelength: 620, refractionIndex: 1.0516, angle: -0.050, gravity: 0.0010002 },
        { name: 'Yellow', hex: '#FFFF00', wavelength: 580, refractionIndex: 1.0517, angle: -0.042, gravity: 0.001004 },
        { name: 'Green', hex: '#00FF00', wavelength: 530, refractionIndex: 1.0518, angle: -0.036, gravity: 0.001006 },
        { name: 'Blue', hex: '#0000FF', wavelength: 470, refractionIndex: 1.0519, angle: -0.028, gravity: 0.001008 },
        { name: 'Indigo', hex: '#4B0082', wavelength: 420, refractionIndex: 1.0520, angle: -0.020, gravity: 0.001010 },
        { name: 'Violet', hex: '#8B00FF', wavelength: 400, refractionIndex: 1.0521, angle: -0.012, gravity: 0.001012 }
      ];
      
      return {
        decompose: true,
        colors: colors,
        position: { x: particle.x, y: particle.y },
        velocity: particle.velocity,
        speed: particle.speed
      };
    }

    // Calculate the mirror's normal vector based on its angle
    const mirrorAngle = this.angle * Math.PI / 180;
    
    // Calculate the mirror's normal vector (perpendicular to mirror surface)
    const normal = {
      x: Math.cos(mirrorAngle + Math.PI/2),
      y: Math.sin(mirrorAngle + Math.PI/2)
    };
    
    // Normalize the normal vector
    const normalLength = Math.sqrt(normal.x * normal.x + normal.y * normal.y);
    normal.x /= normalLength;
    normal.y /= normalLength;
    
    // Calculate incident vector (particle's velocity)
    const incidentVector = {
      x: particle.velocity.x,
      y: particle.velocity.y
    };
    const incidentLength = Math.sqrt(incidentVector.x * incidentVector.x + incidentVector.y * incidentVector.y);
    
    // Normalize incident vector
    const normalizedIncident = {
      x: incidentVector.x / incidentLength,
      y: incidentVector.y / incidentLength
    };
    
    // Calculate dot product between incident and normal
    const dotProduct = normalizedIncident.x * normal.x + normalizedIncident.y * normal.y;
    
    // Calculate reflection vector using the formula: R = I - 2(I·N)N
    // where I is incident vector, N is normal vector, and R is reflection vector
    const reflectionVector = {
      x: normalizedIncident.x - 2 * dotProduct * normal.x,
      y: normalizedIncident.y - 2 * dotProduct * normal.y
    };
    
    // Scale reflection vector by particle's original speed
    const speed = Math.sqrt(particle.velocity.x * particle.velocity.x + particle.velocity.y * particle.velocity.y);
    particle.velocity.x = reflectionVector.x * speed;
    particle.velocity.y = reflectionVector.y * speed;
    
    // Add a very small amount of randomness (0.1% variation) to simulate microscopic surface imperfections
    const randomness = 0.001;
    particle.velocity.x *= 1 + (Math.random() - 0.5) * randomness;
    particle.velocity.y *= 1 + (Math.random() - 0.5) * randomness;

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