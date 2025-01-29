import { updateColorInfo } from './script.js';

export class ColorParticle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.speed = 5;
    this.angle = 0;
    this.isRefracted = false;
    
    // Physics properties
    this.velocity = {
      x: this.speed * Math.cos(this.angle),
      y: this.speed * Math.sin(this.angle)
    };
  }
  
  update() {
    this.x += this.velocity.x;
    this.y += this.velocity.y;
  }
  
  draw(ctx) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
  }
  
  refract(prismAngle) {
    if (this.isRefracted) return;
    
    this.isRefracted = true;
    
    // Calculate new color based on refraction
    const colors = [
      { name: 'Red', hex: '#FF0000', wavelength: 700, refractionIndex: 1.513 },
      { name: 'Orange', hex: '#FF7F00', wavelength: 620, refractionIndex: 1.515 },
      { name: 'Yellow', hex: '#FFFF00', wavelength: 580, refractionIndex: 1.517 },
      { name: 'Green', hex: '#00FF00', wavelength: 530, refractionIndex: 1.519 },
      { name: 'Blue', hex: '#0000FF', wavelength: 470, refractionIndex: 1.522 },
      { name: 'Violet', hex: '#8B00FF', wavelength: 400, refractionIndex: 1.524 }
    ];
    
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    this.color = randomColor.hex;
    
    // Calculate new angle based on refraction index
    const refractionAngle = prismAngle + 
      (randomColor.refractionIndex - 1.5) * Math.PI / 8;
    
    this.velocity.x = this.speed * Math.cos(refractionAngle);
    this.velocity.y = this.speed * Math.sin(refractionAngle);
    
    // Update color info display
    updateColorInfo(colors);
  }
  
  isOnScreen(width, height) {
    return this.x >= 0 && this.x <= width && this.y >= 0 && this.y <= height;
  }
}