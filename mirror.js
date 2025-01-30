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
      // Decompose white light into spectrum, similar to mirror dome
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

    // Convert angle to radians for calculations
    const mirrorAngle = this.angle * Math.PI / 180;
    
    // Calculate mirror's normal vector (perpendicular to mirror surface)
    const normal = {
      x: Math.cos(mirrorAngle),
      y: Math.sin(mirrorAngle)
    };
    
    // Calculate relative position of particle to mirror center
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    
    // Project particle position onto mirror normal to determine which side it's approaching from
    const dotProduct = dx * normal.x + dy * normal.y;
    
    // Ensure normal points towards incoming particle
    if (dotProduct > 0) {
      normal.x = -normal.x;
      normal.y = -normal.y;
    }
    
    // Calculate reflection using the formula: R = V - 2(V·N)N
    // Where V is incident velocity, N is normal vector, and R is reflected velocity
    const v = particle.velocity;
    const dotProductVelocity = v.x * normal.x + v.y * normal.y;
    
    // Calculate new velocity components
    particle.velocity.x = v.x - 2 * dotProductVelocity * normal.x;
    particle.velocity.y = v.y - 2 * dotProductVelocity * normal.y;
    
    // Add small random perturbation to simulate surface imperfections (0.5% variation)
    const perturbation = 0.005;
    particle.velocity.x *= 1 + (Math.random() * 2 - 1) * perturbation;
    particle.velocity.y *= 1 + (Math.random() * 2 - 1) * perturbation;
    
    // Normalize velocity to maintain constant speed
    const speed = Math.sqrt(particle.velocity.x * particle.velocity.x + particle.velocity.y * particle.velocity.y);
    particle.velocity.x = (particle.velocity.x / speed) * particle.speed;
    particle.velocity.y = (particle.velocity.y / speed) * particle.speed;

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