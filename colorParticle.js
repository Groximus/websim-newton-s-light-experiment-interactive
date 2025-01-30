import { updateColorInfo } from './script.js';

export class ColorParticle {
  constructor(x, y, color, speed = 5) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.speed = speed;
    this.angle = 0;
    this.isRefracted = false;
    this.gravity = 0;
    this.momentum = {x: 0, y: 0};
    this.velocity = {
      x: this.speed * Math.cos(this.angle),
      y: this.speed * Math.sin(this.angle)
    };
    this.isFading = false;
    this.fadeStartTime = 0;
    this.opacity = 1;
    this.setZIndex(color);
  }
  
  setZIndex(color) {
    const zIndexMap = {
      '#FF0000': 7, 
      '#FF7F00': 6, 
      '#FFFF00': 5, 
      '#00FF00': 4, 
      '#0000FF': 3, 
      '#4B0082': 2, 
      '#8B00FF': 1, 
      'white': 8    
    };
    this.zIndex = zIndexMap[color] || 1;
  }
  
  update() {
    if (this.isRefracted) {
      this.velocity.y += this.gravity;
    }
    
    const currentAngle = Math.atan2(this.velocity.y, this.velocity.x);
    this.velocity.x = this.speed * Math.cos(currentAngle);
    this.velocity.y = this.speed * Math.sin(currentAngle);
    
    if (this.isRefracted) {
      this.velocity.y += this.gravity;
    }
    
    this.x += this.velocity.x;
    this.y += this.velocity.y;
  }
  
  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.opacity * 0.15; 
    ctx.globalCompositeOperation = 'source-over';
    ctx.beginPath();
    ctx.arc(this.x, this.y, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
    
    // Add glow effect with proper color format
    const gradient = ctx.createRadialGradient(
      this.x, this.y, 0,
      this.x, this.y, 5
    );
    const colorWithOpacity = this.color === 'white' ? 
      'rgba(255, 255, 255, 0.25)' : 
      this.color.replace(')', ', 0.25)').replace('rgb', 'rgba');
    
    gradient.addColorStop(0, colorWithOpacity);
    gradient.addColorStop(1, 'transparent');
    ctx.globalAlpha = this.opacity * 0.3;
    ctx.fillStyle = gradient;
    ctx.fill();
    
    ctx.restore();
  }
  
  refract(prismAngle) {
    if (this.isRefracted) return;
    
    this.isRefracted = true;
    
    const colors = [
      { name: 'Red', hex: '#FF0000', wavelength: 700, refractionIndex: 1.0515, angle: -0.058, gravity: 0.001 },
      { name: 'Orange', hex: '#FF7F00', wavelength: 620, refractionIndex: 1.0516, angle: -0.050, gravity: 0.0010002 },
      { name: 'Yellow', hex: '#FFFF00', wavelength: 580, refractionIndex: 1.0517, angle: -0.042, gravity: 0.001004 },
      { name: 'Green', hex: '#00FF00', wavelength: 530, refractionIndex: 1.0518, angle: -0.036, gravity: 0.001006 },
      { name: 'Blue', hex: '#0000FF', wavelength: 470, refractionIndex: 1.0519, angle: -0.028, gravity: 0.001008 },
      { name: 'Indigo', hex: '#4B0082', wavelength: 420, refractionIndex: 1.0520, angle: -0.020, gravity: 0.001010 },
      { name: 'Violet', hex: '#8B00FF', wavelength: 400, refractionIndex: 1.0521, angle: -0.012, gravity: 0.001012 }
    ];
    
    const clonedParticles = [];
    colors.forEach((colorInfo) => {
      const clonedParticle = new ColorParticle(this.x, this.y, colorInfo.hex, this.speed);
      clonedParticle.isRefracted = true;
      clonedParticle.gravity = colorInfo.gravity;
      
      const incidentAngle = Math.atan2(this.velocity.y, this.velocity.x);
      const n1 = 1.0;  
      const n2 = colorInfo.refractionIndex;
      
      const theta1 = incidentAngle - prismAngle;
      const theta2 = Math.asin((n1 * Math.sin(theta1)) / n2);
      
      const finalAngle = prismAngle + theta2 + colorInfo.angle;
      
      clonedParticle.momentum.x = this.velocity.x;
      clonedParticle.momentum.y = this.velocity.y;
      
      clonedParticle.velocity.x = this.speed * Math.cos(finalAngle);
      clonedParticle.velocity.y = this.speed * Math.sin(finalAngle);
      
      clonedParticles.push(clonedParticle);
    });
    
    updateColorInfo(colors);
    
    return clonedParticles;
  }
  
  isOnScreen(width, height) {
    return this.x >= 0 && this.x <= width && this.y >= 0 && this.y <= height;
  }
}