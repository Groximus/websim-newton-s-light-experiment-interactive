import { ColorParticle } from './colorParticle.js';
import { LightSource } from './lightSource.js';
import { Prism } from './prism.js';
import { Wall } from './wall.js';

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
const prism = new Prism(300, canvas.height / 2);
const wall = new Wall(canvas.width - 150, canvas.height / 2, 20, 200, 0);
let particles = [];

// Controls
const intensitySlider = document.getElementById('intensitySlider');
const angleSlider = document.getElementById('angleSlider');
const speedSlider = document.getElementById('speedSlider');
const wallAngleSlider = document.getElementById('wallAngleSlider');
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
  const intensity = (intensitySlider.value / 100) * 5; 
  const particleCount = Math.floor(intensity * 3);
  const baseSpeed = speedSlider.value / 10;
  
  for (let i = 0; i < particleCount; i++) {
    // Add random variation to speed (±20% of base speed)
    const speedVariation = baseSpeed * 0.2; 
    const randomSpeed = baseSpeed + (Math.random() * speedVariation * 2 - speedVariation);
    
    const particle = new ColorParticle(
      lightSource.x,
      lightSource.y + (Math.random() * 45 - 23),
      'white',
      randomSpeed
    );
    particles.push(particle);
  }
}

function fadeTrails() {
  // Reduce the fade rate even further for more persistent trails
  trailCtx.fillStyle = 'rgba(0, 0, 0, 0.02)'; 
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
  
  // Draw wall
  wall.angle = wallAngleSlider.value;
  wall.draw(ctx);
  
  // Update particles speed from slider
  const newSpeed = speedSlider.value / 10;
  
  // Sort particles by z-index before drawing
  particles.sort((a, b) => a.zIndex - b.zIndex);
  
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
    
    // Check collision with wall
    if (wall.checkCollision(particle)) {
      particle.velocity.x = 0;
      particle.velocity.y = 0;
      particle.speed = 0;

      if (!particle.isFading) {
        particle.isFading = true;
        particle.fadeStartTime = performance.now();
      }
    }

    // Handle fading out
    if (particle.isFading) {
      const elapsed = performance.now() - particle.fadeStartTime;
      if (elapsed >= 500) {
        return false; // Remove particle
      } else {
        particle.opacity = 1 - elapsed / 500;
      }
    }
    
    // Draw trail on trail canvas with larger particle size and increased opacity
    trailCtx.save();
    trailCtx.globalAlpha = 0.5; 
    trailCtx.globalCompositeOperation = 'source-over';
    trailCtx.beginPath();
    trailCtx.arc(particle.x, particle.y, 2, 0, Math.PI * 2); 
    trailCtx.fillStyle = particle.color;
    trailCtx.fill();
    
    // Add an additional glow effect for more concentration
    const gradient = trailCtx.createRadialGradient(
      particle.x, particle.y, 0,
      particle.x, particle.y, 4
    );
    const colorWithOpacity = particle.color === 'white' ? 
      'rgba(255, 255, 255, 0.5)' : 
      particle.color.replace(')', ', 0.5)').replace('rgb', 'rgba');
    
    gradient.addColorStop(0, colorWithOpacity);
    gradient.addColorStop(1, 'transparent');
    trailCtx.globalAlpha = 0.3;
    trailCtx.fillStyle = gradient;
    trailCtx.fill();
    
    trailCtx.restore();
    
    // Draw particle on main canvas
    particle.draw(ctx);
    
    return particle.isOnScreen(canvas.width, canvas.height);
  });
  
  // Add the new colored particles
  particles.push(...newParticles);
  
  // Create particles more frequently
  if (Math.random() < 0.95) { 
    createParticles();
  }

  requestAnimationFrame(update);
}

// Event listeners
resetBtn.addEventListener('click', () => {
  particles = [];
  prism.x = 300;
  prism.y = canvas.height / 2;
  angleSlider.value = 45;
  trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
});

let isDraggingPrism = false;
let isDraggingLight = false;
let isDraggingWall = false;
let dragOffset = { x: 0, y: 0 };

// Improve cursor feedback
function updateCursor(x, y) {
  const isPrismHovered = prism.containsPoint(x, y);
  const dx = x - lightSource.x;
  const dy = y - lightSource.y;
  const isLightHovered = Math.sqrt(dx * dx + dy * dy) < lightSource.radius * 2;
  const isWallHovered = wall.containsPoint(x, y);
  
  if (isDraggingPrism || isDraggingLight || isDraggingWall) {
    canvas.style.cursor = 'grabbing';
  } else if (isPrismHovered || isLightHovered || isWallHovered) {
    canvas.style.cursor = 'grab';
  } else {
    canvas.style.cursor = 'default';
  }
}

canvas.addEventListener('mousedown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  // Check if clicking on prism
  if (prism.containsPoint(x, y)) {
    isDraggingPrism = true;
    dragOffset.x = x - prism.x;
    dragOffset.y = y - prism.y;
  }
  
  // Check if clicking on light source
  const dx = x - lightSource.x;
  const dy = y - lightSource.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  if (distance < lightSource.radius * 2) {
    isDraggingLight = true;
    dragOffset.x = x - lightSource.x;
    dragOffset.y = y - lightSource.y;
  }
  
  // Check if clicking on wall
  if (wall.containsPoint(x, y)) {
    isDraggingWall = true;
    dragOffset.x = x - wall.x;
    dragOffset.y = y - wall.y;
  }
  
  updateCursor(x, y);
});

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  if (isDraggingPrism) {
    prism.x = x - dragOffset.x;
    prism.y = y - dragOffset.y;
    
    // Keep prism within canvas bounds
    prism.x = Math.max(prism.size, Math.min(canvas.width - prism.size, prism.x));
    prism.y = Math.max(prism.size, Math.min(canvas.height - prism.size, prism.y));
  }
  
  if (isDraggingLight) {
    lightSource.x = x - dragOffset.x;
    lightSource.y = y - dragOffset.y;
    
    // Keep light source within canvas bounds
    lightSource.x = Math.max(lightSource.radius, Math.min(canvas.width - lightSource.radius, lightSource.x));
    lightSource.y = Math.max(lightSource.radius, Math.min(canvas.height - lightSource.radius, lightSource.y));
  }
  
  if (isDraggingWall) {
    wall.x = x - dragOffset.x;
    wall.y = y - dragOffset.y;
    
    // Keep wall within canvas bounds
    wall.x = Math.max(wall.width, Math.min(canvas.width - wall.width, wall.x));
    wall.y = Math.max(wall.height, Math.min(canvas.height - wall.height, wall.y));
  }
  
  updateCursor(x, y);
});

canvas.addEventListener('mouseup', () => {
  isDraggingPrism = false;
  isDraggingLight = false;
  isDraggingWall = false;
  updateCursor(0, 0);
});

// Add event listener for mouse leaving canvas
canvas.addEventListener('mouseleave', () => {
  isDraggingPrism = false;
  isDraggingLight = false;
  isDraggingWall = false;
  canvas.style.cursor = 'default';
});

// Start simulation
update();