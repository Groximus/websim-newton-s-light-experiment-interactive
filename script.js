import { ColorParticle } from './colorParticle.js';
import { LightSource } from './lightSource.js';
import { Prism } from './prism.js';

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const trailCanvas = document.createElement('canvas');
const trailCtx = trailCanvas.getContext('2d');
const engine = Matter.Engine.create();
const world = engine.world;

// Disable world gravity (we'll handle it per particle)
engine.world.gravity.y = 0;

// Setup canvas size
function resizeCanvas() {
  canvas.width = canvas.parentElement.clientWidth;
  canvas.height = canvas.parentElement.clientHeight;
  trailCanvas.width = canvas.width;
  trailCanvas.height = canvas.height;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Initialize objects
const lightSource = new LightSource(100, canvas.height / 2);
const prism = new Prism(canvas.width / 2, canvas.height / 2);
let particles = [];

// Controls
const intensitySlider = document.getElementById('intensitySlider');
const angleSlider = document.getElementById('angleSlider');
const speedSlider = document.getElementById('speedSlider');
const resetBtn = document.getElementById('resetBtn');

// Export updateColorInfo function
export function updateColorInfo(colors) {
  const colorInfo = document.getElementById('color-info');
  colorInfo.innerHTML = colors.map(color => `
    <div class="color-item" style="border-left: 4px solid ${color.hex}">
      <strong>${color.name}</strong>
      <br>
      Wavelength: ${color.wavelength}nm
      <br>
      Refraction Index: ${color.refractionIndex.toFixed(3)}
      <br>
      Gravity: ${color.gravity.toFixed(3)}
    </div>
  `).join('');
}

function createParticles() {
  const intensity = intensitySlider.value / 100;
  const particleCount = Math.floor(intensity * 20);
  const speed = speedSlider.value / 10;
  
  for (let i = 0; i < particleCount; i++) {
    const particle = new ColorParticle(
      lightSource.x,
      lightSource.y + (Math.random() * 60), 
      'white',
      speed
    );
    particles.push(particle);
  }
}

function fadeTrails() {
  trailCtx.fillStyle = 'rgba(0, 0, 0, 0.1)';
  trailCtx.fillRect(0, 0, trailCanvas.width, trailCanvas.height);
}

function update() {
  Matter.Engine.update(engine);
  
  // Clear main canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Fade trails
  fadeTrails();
  
  // Draw trails canvas onto main canvas
  ctx.drawImage(trailCanvas, 0, 0);
  
  // Draw light source
  lightSource.draw(ctx);
  
  // Draw prism
  prism.angle = angleSlider.value * Math.PI / 180;
  prism.draw(ctx);
  
  // Update particles speed from slider
  const newSpeed = speedSlider.value / 10;
  
  // Update and draw particles
  let newParticles = [];
  
  particles = particles.filter(particle => {
    particle.update();
    particle.speed = newSpeed;
    
    // Check collision with prism
    if (prism.checkCollision(particle)) {
      const clonedParticles = particle.refract(prism.angle);
      if (clonedParticles) {
        newParticles.push(...clonedParticles);
        return false; // Remove the original white particle
      }
    }
    
    // Draw trail on trail canvas
    trailCtx.beginPath();
    trailCtx.arc(particle.x, particle.y, 1, 0, Math.PI * 2);
    trailCtx.fillStyle = particle.color;
    trailCtx.fill();
    
    // Draw particle on main canvas
    particle.draw(ctx);
    
    // Remove particles that are off screen
    return particle.isOnScreen(canvas.width, canvas.height);
  });
  
  // Add the new colored particles
  particles.push(...newParticles);
  
  // Create new particles
  if (Math.random() < 0.3) {
    createParticles();
  }
  
  requestAnimationFrame(update);
}

// Event listeners
resetBtn.addEventListener('click', () => {
  particles = [];
  prism.reset();
  angleSlider.value = 45;
  trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
});

// Make light source and prism draggable
let isDraggingPrism = false;
let isDraggingLight = false;

canvas.addEventListener('mousedown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  // Check if clicking on prism
  if (prism.containsPoint(x, y)) {
    isDraggingPrism = true;
  }
  
  // Check if clicking on light source
  const dx = x - lightSource.x;
  const dy = y - lightSource.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  if (distance < lightSource.radius * 2) {
    isDraggingLight = true;
  }
});

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  if (isDraggingPrism) {
    prism.x = x;
    prism.y = y;
  }
  
  if (isDraggingLight) {
    lightSource.x = x;
    lightSource.y = y;
  }
});

canvas.addEventListener('mouseup', () => {
  isDraggingPrism = false;
  isDraggingLight = false;
});

// Start simulation
update();