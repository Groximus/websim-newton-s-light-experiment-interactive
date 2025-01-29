import { ColorParticle } from './colorParticle.js';
import { LightSource } from './lightSource.js';
import { Prism } from './prism.js';
import { Wall } from './wall.js';

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');
  const trailCanvas = document.createElement('canvas');
  const trailCtx = trailCanvas.getContext('2d');
  const engine = Matter.Engine.create();
  const world = engine.world;

  // Controls - ensure they exist before accessing
  const intensitySlider = document.getElementById('intensitySlider');
  const angleSlider = document.getElementById('angleSlider');
  const speedSlider = document.getElementById('speedSlider');
  const wallAngleSlider = document.getElementById('wallAngleSlider');
  const resetBtn = document.getElementById('resetBtn');

  // Verify all required elements are present
  if (!canvas || !intensitySlider || !angleSlider || !speedSlider || !wallAngleSlider || !resetBtn) {
    console.error('Required DOM elements not found');
    return;
  }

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
  const wall = new Wall(canvas.width * 0.75, canvas.height / 2);
  let particles = [];
  let isDraggingPrism = false;
  let isDraggingLight = false;
  let isDraggingWall = false;
  let dragOffset = { x: 0, y: 0 };

  // Export updateColorInfo function
  window.updateColorInfo = function(colors) {
    const colorInfo = document.getElementById('color-info');
    if (!colorInfo) return;
    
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
  };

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
    
    // Draw wall
    wall.angle = wallAngleSlider.value * Math.PI / 180;
    wall.draw(ctx);
    
    // Update particles speed from slider
    const newSpeed = speedSlider.value / 10;
    
    // Update and draw particles
    let newParticles = [];
    
    particles = particles.filter(particle => {
      // Check wall collision first
      if (wall.checkCollision(particle)) {
        if (!particle.isFading) {
          particle.fadeStartTime = Date.now();
          particle.velocity.x = 0;
          particle.velocity.y = 0;
          particle.speed = 0;
          particle.isFading = true;
        }
      }
      
      if (particle.isFading) {
        const elapsed = Date.now() - particle.fadeStartTime;
        if (elapsed >= 500) return false; // Remove particle after 500ms
        
        const opacity = 1 - (elapsed / 500);
        particle.color = particle.color.replace(/[\d.]+\)$/g, `${opacity})`);
      }
      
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
      if (!particle.isFading || particle.color.match(/[\d.]+\)$/)[0] > 0.1) {
        trailCtx.beginPath();
        trailCtx.arc(particle.x, particle.y, 1, 0, Math.PI * 2);
        trailCtx.fillStyle = particle.color;
        trailCtx.fill();
      }
      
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
      wall.y = Math.max(wall.height/2, Math.min(canvas.height - wall.height/2, wall.y));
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

  // Export necessary functions for other modules
  window.updateColorInfo = updateColorInfo;
});