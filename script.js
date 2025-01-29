import { ColorParticle } from './colorParticle.js';
import { LightSource } from './lightSource.js';
import { Prism } from './prism.js';

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const engine = Matter.Engine.create();
const world = engine.world;

// Disable gravity
engine.world.gravity.y = 0;

// Setup canvas size
function resizeCanvas() {
  canvas.width = canvas.parentElement.clientWidth;
  canvas.height = canvas.parentElement.clientHeight;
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
    </div>
  `).join('');
}

function createParticles() {
  const intensity = intensitySlider.value / 100;
  const particleCount = Math.floor(intensity * 10); // Reduced for clearer visualization
  
  for (let i = 0; i < particleCount; i++) {
    const particle = new ColorParticle(
      lightSource.x,
      lightSource.y + (Math.random() * 60),  // Spread particles vertically
      'rgba(255, 255, 255, 0.8)' // Slightly transparent white
    );
    particles.push(particle);
  }
}

function update() {
  Matter.Engine.update(engine);
  
  // Apply post-processing blur for enhanced glow
  ctx.filter = 'blur(1px)';
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Draw particles first for better glow effect
  particles.forEach(particle => particle.draw(ctx));
  
  // Reset blur for sharp objects
  ctx.filter = 'none';
  
  // Draw light source
  lightSource.draw(ctx);
  
  // Draw prism
  prism.angle = angleSlider.value * Math.PI / 180;
  prism.draw(ctx);
  
  // Update particles
  particles = particles.filter(particle => {
    particle.update();
    
    if (prism.checkCollision(particle)) {
      particle.refract(prism.angle);
    }
    
    return particle.isOnScreen(canvas.width, canvas.height);
  });
  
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
});

// Make prism draggable
let isDragging = false;
canvas.addEventListener('mousedown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  if (prism.containsPoint(x, y)) {
    isDragging = true;
  }
});

canvas.addEventListener('mousemove', (e) => {
  if (isDragging) {
    const rect = canvas.getBoundingClientRect();
    prism.x = e.clientX - rect.left;
    prism.y = e.clientY - rect.top;
  }
});

canvas.addEventListener('mouseup', () => {
  isDragging = false;
});

// Start simulation
update();