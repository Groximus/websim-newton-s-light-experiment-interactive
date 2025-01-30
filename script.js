import { ColorParticle } from './colorParticle.js';
import { LightSource } from './lightSource.js';
import { Prism } from './prism.js';
import { Wall, SegmentedWall, ColoredWall } from './wall.js';
import { MirrorDome, RectangularMirror, TriangularMirror } from './mirror.js';
import { MagnifyingGlass } from './magnifyingGlass.js';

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

// Add resize handling for drag and drop
let previousWidth = canvas.width;
let previousHeight = canvas.height;
window.addEventListener('resize', () => {
  resizeCanvas();
  // Update all object positions relative to new canvas size
  const widthRatio = canvas.width / previousWidth;
  const heightRatio = canvas.height / previousHeight;
  
  lightSource.x *= widthRatio;
  lightSource.y *= heightRatio;
  
  lightSource2.x *= widthRatio;
  lightSource2.y *= heightRatio;
  
  prism.x *= widthRatio;
  prism.y *= heightRatio;
  
  prism2.x *= widthRatio;
  prism2.y *= heightRatio;
  
  wall.x *= widthRatio;
  wall.y *= heightRatio;
  
  wall2.x *= widthRatio;
  wall2.y *= heightRatio;
  
  mirrorDome.x *= widthRatio;
  mirrorDome.y *= heightRatio;
  
  mirrorDome2.x *= widthRatio;
  mirrorDome2.y *= heightRatio;
  
  rectangularMirror.x *= widthRatio;
  rectangularMirror.y *= heightRatio;
  
  rectangularMirror2.x *= widthRatio;
  rectangularMirror2.y *= heightRatio;
  
  segmentedWall.x *= widthRatio;
  segmentedWall.y *= heightRatio;
  
  segmentedWall2.x *= widthRatio;
  segmentedWall2.y *= heightRatio;
  
  triangularMirror.x *= widthRatio;
  triangularMirror.y *= heightRatio;
  
  triangularMirror2.x *= widthRatio;
  triangularMirror2.y *= heightRatio;
  
  coloredWall.x *= widthRatio;
  coloredWall.y *= heightRatio;
  coloredWall2.x *= widthRatio;
  coloredWall2.y *= heightRatio;
  
  magnifyingGlass.x *= widthRatio;
  magnifyingGlass.y *= heightRatio;
  magnifyingGlass2.x *= widthRatio;
  magnifyingGlass2.y *= heightRatio;
  
  previousWidth = canvas.width;
  previousHeight = canvas.height;
});

// Update mouse interaction to use canvas-relative coordinates
function getCanvasPoint(e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY
  };
}

// Initialize objects and their duplicates
const lightSource = new LightSource(10, canvas.height / 2);
const lightSource2 = new LightSource(50, canvas.height / 3);
const prism = new Prism(850, canvas.height / 2);
const prism2 = new Prism(150, canvas.height / 3);
const wall = new Wall(canvas.width - 20, canvas.height / 2, 20, 200, 0);
const wall2 = new Wall(canvas.width - 50, canvas.height / 3, 20, 200, 0);
const mirrorDome = new MirrorDome(canvas.width / 2, canvas.height - 100);
const mirrorDome2 = new MirrorDome(canvas.width / 2, canvas.height - 200);
const rectangularMirror = new RectangularMirror(canvas.width - 500, canvas.height / 2+40);
const rectangularMirror2 = new RectangularMirror(canvas.width - 100, canvas.height / 3+40);
const segmentedWall = new SegmentedWall(canvas.width - 90, canvas.height / 2 + 150); 
const segmentedWall2 = new SegmentedWall(canvas.width - 90, canvas.height / 3);
const triangularMirror = new TriangularMirror(canvas.width - 200, canvas.height / 2 - 150);
const triangularMirror2 = new TriangularMirror(canvas.width - 200, canvas.height / 3 - 100);
const coloredWall = new ColoredWall(canvas.width - 150, canvas.height / 2 - 170);
const coloredWall2 = new ColoredWall(canvas.width - 150, canvas.height / 3 - 50);
const magnifyingGlass = new MagnifyingGlass(canvas.width - 550, canvas.height / 3 - 50);
const magnifyingGlass2 = new MagnifyingGlass(canvas.width - 450, canvas.height / 3 - 50);
let particles = [];

// Add visibility state for all elements including duplicates
const elementVisibility = {
  lightSource: true,
  lightSource2: false,
  prism: true,
  prism2: false,
  wall: true,
  wall2: false,
  segmentedWall: true,
  segmentedWall2: false,
  rectMirror: true,
  rectMirror2: false,
  mirrorDome: true,
  mirrorDome2: false,
  triangularMirror: true,
  triangularMirror2: false,
  coloredWall: true,
  coloredWall2: false,
  magnifyingGlass: true,
  magnifyingGlass2: false
};

// Update toggle map to include duplicates
function setupElementToggles() {
  const toggleMap = {
    'lightSourceToggle': '.light-controls',
    'lightSource2Toggle': '.light2-controls',
    'prismToggle': '.prism-controls',
    'prism2Toggle': '.prism2-controls',
    'wallToggle': '.wall-controls',
    'wall2Toggle': '.wall2-controls',
    'segmentedWallToggle': '.segmented-wall-controls',
    'segmentedWall2Toggle': '.segmented-wall2-controls',
    'rectMirrorToggle': '.rect-mirror-controls',
    'rectMirror2Toggle': '.rect-mirror2-controls',
    'mirrorDomeToggle': '.mirror-dome-controls',
    'mirrorDome2Toggle': '.mirror-dome2-controls',
    'triangularMirrorToggle': '.triangular-mirror-controls',
    'triangularMirror2Toggle': '.triangular-mirror2-controls',
    'coloredWallToggle': '.colored-wall-controls',
    'coloredWall2Toggle': '.colored-wall2-controls',
    'magnifyingGlassToggle': '.magnifying-glass-controls',
    'magnifyingGlass2Toggle': '.magnifying-glass2-controls'
  };

  // Set initial visibility based on checkbox states
  Object.entries(toggleMap).forEach(([toggleId, controlSelector]) => {
    const checkbox = document.getElementById(toggleId);
    const controls = document.querySelectorAll(controlSelector);
    controls.forEach(control => {
      control.classList.toggle('hidden', !checkbox.checked);
    });
  });

  // Add change listeners to checkboxes
  Object.entries(toggleMap).forEach(([toggleId, controlSelector]) => {
    const checkbox = document.getElementById(toggleId);
    checkbox.addEventListener('change', (e) => {
      const controls = document.querySelectorAll(controlSelector);
      controls.forEach(control => {
        control.classList.toggle('hidden', !e.target.checked);
      });
    });
  });
}

// Call this function after all DOM elements are loaded
setupElementToggles();

// Add toggle handlers for duplicate elements
const lightSourceToggle = document.getElementById('lightSourceToggle');
const lightSource2Toggle = document.getElementById('lightSource2Toggle');
const prismToggle = document.getElementById('prismToggle');
const prism2Toggle = document.getElementById('prism2Toggle');
const wallToggle = document.getElementById('wallToggle');
const wall2Toggle = document.getElementById('wall2Toggle');
const segmentedWallToggle = document.getElementById('segmentedWallToggle');
const segmentedWall2Toggle = document.getElementById('segmentedWall2Toggle');
const rectMirrorToggle = document.getElementById('rectMirrorToggle');
const rectMirror2Toggle = document.getElementById('rectMirror2Toggle');
const mirrorDomeToggle = document.getElementById('mirrorDomeToggle');
const mirrorDome2Toggle = document.getElementById('mirrorDome2Toggle');
const triangularMirrorToggle = document.getElementById('triangularMirrorToggle');
const triangularMirror2Toggle = document.getElementById('triangularMirror2Toggle');
const coloredWallToggle = document.getElementById('coloredWallToggle');
const coloredWall2Toggle = document.getElementById('coloredWall2Toggle');
const magnifyingGlassToggle = document.getElementById('magnifyingGlassToggle');
const magnifyingGlass2Toggle = document.getElementById('magnifyingGlass2Toggle');

lightSourceToggle.addEventListener('change', (e) => {
  elementVisibility.lightSource = e.target.checked;
});

lightSource2Toggle.addEventListener('change', (e) => {
  elementVisibility.lightSource2 = e.target.checked;
});

prismToggle.addEventListener('change', (e) => {
  elementVisibility.prism = e.target.checked;
});

prism2Toggle.addEventListener('change', (e) => {
  elementVisibility.prism2 = e.target.checked;
});

wallToggle.addEventListener('change', (e) => {
  elementVisibility.wall = e.target.checked;
});

wall2Toggle.addEventListener('change', (e) => {
  elementVisibility.wall2 = e.target.checked;
});

segmentedWallToggle.addEventListener('change', (e) => {
  elementVisibility.segmentedWall = e.target.checked;
});

segmentedWall2Toggle.addEventListener('change', (e) => {
  elementVisibility.segmentedWall2 = e.target.checked;
});

rectMirrorToggle.addEventListener('change', (e) => {
  elementVisibility.rectMirror = e.target.checked;
});

rectMirror2Toggle.addEventListener('change', (e) => {
  elementVisibility.rectMirror2 = e.target.checked;
});

mirrorDomeToggle.addEventListener('change', (e) => {
  elementVisibility.mirrorDome = e.target.checked;
});

mirrorDome2Toggle.addEventListener('change', (e) => {
  elementVisibility.mirrorDome2 = e.target.checked;
});

triangularMirrorToggle.addEventListener('change', (e) => {
  elementVisibility.triangularMirror = e.target.checked;
});

triangularMirror2Toggle.addEventListener('change', (e) => {
  elementVisibility.triangularMirror2 = e.target.checked;
});

coloredWallToggle.addEventListener('change', (e) => {
  elementVisibility.coloredWall = e.target.checked;
});

coloredWall2Toggle.addEventListener('change', (e) => {
  elementVisibility.coloredWall2 = e.target.checked;
});

magnifyingGlassToggle.addEventListener('change', (e) => {
  elementVisibility.magnifyingGlass = e.target.checked;
});

magnifyingGlass2Toggle.addEventListener('change', (e) => {
  elementVisibility.magnifyingGlass2 = e.target.checked;
});

// Controls
const intensitySlider = document.getElementById('intensitySlider');
const angleSlider = document.getElementById('angleSlider');
const speedSlider = document.getElementById('speedSlider');
const wallAngleSlider = document.getElementById('wallAngleSlider');
const mirrorAngleSlider = document.getElementById('mirrorAngleSlider');
const rectMirrorAngleSlider = document.getElementById('rectMirrorAngleSlider');
const segmentedWallAngleSlider = document.getElementById('segmentedWallAngleSlider');
const resetBtn = document.getElementById('resetBtn');
const lightAngleSlider = document.getElementById('lightAngleSlider');
const trailToggle = document.getElementById('trailToggle');
const light2AngleSlider = document.getElementById('light2AngleSlider');
const intensity2Slider = document.getElementById('intensity2Slider');
const speed2Slider = document.getElementById('speed2Slider');
const angle2Slider = document.getElementById('angle2Slider');
const wall2AngleSlider = document.getElementById('wall2AngleSlider');
const mirror2AngleSlider = document.getElementById('mirror2AngleSlider');
const rectMirror2AngleSlider = document.getElementById('rectMirror2AngleSlider');
const segmentedWall2AngleSlider = document.getElementById('segmentedWall2AngleSlider');
const triangularMirror2AngleSlider = document.getElementById('triangularMirror2AngleSlider');
const coloredWallAngleSlider = document.getElementById('coloredWallAngleSlider');
const coloredWallColorPicker = document.getElementById('coloredWallColorPicker');
const coloredWall2AngleSlider = document.getElementById('coloredWall2AngleSlider');
const coloredWall2ColorPicker = document.getElementById('coloredWall2ColorPicker');
const magnifyingGlassAngleSlider = document.getElementById('magnifyingGlassAngleSlider');
const magnifyingGlassAngleSlider2 = document.getElementById('magnifyingGlassAngleSlider2');

// Elements menu toggle
const elementsBtn = document.getElementById('elementsBtn');
const elementsMenu = document.getElementById('elementsMenu');

// Toggle elements menu
elementsBtn.addEventListener('click', () => {
  elementsMenu.classList.toggle('hidden');
});

// Close menu when clicking outside
document.addEventListener('click', (e) => {
  if (!elementsMenu.contains(e.target) && !elementsBtn.contains(e.target)) {
    elementsMenu.classList.add('hidden');
  }
});

let isDraggingPrism = false;
let isDraggingPrism2 = false;
let isDraggingLight = false;
let isDraggingLight2 = false;
let isDraggingWall = false;
let isDraggingWall2 = false;
let isDraggingMirror = false;
let isDraggingMirror2 = false;
let isDraggingRectMirror = false;
let isDraggingRectMirror2 = false;
let isDraggingSegmentedWall = false;
let isDraggingSegmentedWall2 = false;
let isDraggingTriangularMirror = false;
let isDraggingTriangularMirror2 = false;
let isDraggingColoredWall = false;
let isDraggingColoredWall2 = false;
let isDraggingMagnifyingGlass = false;
let isDraggingMagnifyingGlass2 = false;
let dragOffset = { x: 0, y: 0 };

coloredWallColorPicker.addEventListener('input', (e) => {
  coloredWall.color = e.target.value;
  coloredWall.wavelength = coloredWall.getWavelengthFromColor(e.target.value);
});

coloredWall2ColorPicker.addEventListener('input', (e) => {
  coloredWall2.color = e.target.value;
  coloredWall2.wavelength = coloredWall2.getWavelengthFromColor(e.target.value);
});

function update() {
  Matter.Engine.update(engine);
  
  // Clear main canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Fade trails
  function fadeTrails() {
    if (!trailToggle.checked) {
      // Clear the entire trail canvas if trails are disabled
      trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
      return;
    }
    // Original trail fade logic
    trailCtx.fillStyle = 'rgba(0, 0, 0, 0.05)';
    trailCtx.fillRect(0, 0, trailCanvas.width, trailCanvas.height);
  }
  fadeTrails();
  
  // Draw trails canvas onto main canvas
  ctx.drawImage(trailCanvas, 0, 0);
  
  // Draw first set of objects based on visibility
  if (elementVisibility.lightSource) {
    lightSource.draw(ctx);
  }
  
  if (elementVisibility.lightSource2) {
    lightSource2.draw(ctx);
  }
  
  if (elementVisibility.prism) {
    prism.angle = angleSlider.value * Math.PI / 180;
    prism.draw(ctx);
  }
  
  if (elementVisibility.prism2) {
    prism2.angle = angle2Slider.value * Math.PI / 180;
    prism2.draw(ctx);
  }
  
  if (elementVisibility.wall) {
    wall.angle = wallAngleSlider.value;
    wall.draw(ctx);
  }
  
  if (elementVisibility.wall2) {
    wall2.angle = wall2AngleSlider.value;
    wall2.draw(ctx);
  }
  
  if (elementVisibility.mirrorDome) {
    mirrorDome.angle = mirrorAngleSlider.value;
    mirrorDome.draw(ctx);
  }
  
  if (elementVisibility.mirrorDome2) {
    mirrorDome2.angle = mirror2AngleSlider.value;
    mirrorDome2.draw(ctx);
  }
  
  if (elementVisibility.rectMirror) {
    rectangularMirror.angle = rectMirrorAngleSlider.value;
    rectangularMirror.draw(ctx);
  }
  
  if (elementVisibility.rectMirror2) {
    rectangularMirror2.angle = rectMirror2AngleSlider.value;
    rectangularMirror2.draw(ctx);
  }
  
  if (elementVisibility.segmentedWall) {
    segmentedWall.angle = segmentedWallAngleSlider.value;
    segmentedWall.draw(ctx);
  }
  
  if (elementVisibility.segmentedWall2) {
    segmentedWall2.angle = segmentedWall2AngleSlider.value;
    segmentedWall2.draw(ctx);
  }
  
  if (elementVisibility.triangularMirror) {
    triangularMirror.angle = triangularMirrorAngleSlider.value;
    triangularMirror.draw(ctx);
  }
  
  if (elementVisibility.triangularMirror2) {
    triangularMirror2.angle = triangularMirror2AngleSlider.value;
    triangularMirror2.draw(ctx);
  }
  
  if (elementVisibility.coloredWall) {
    coloredWall.angle = coloredWallAngleSlider.value;
    coloredWall.draw(ctx);
  }
  
  if (elementVisibility.coloredWall2) {
    coloredWall2.angle = coloredWall2AngleSlider.value;
    coloredWall2.draw(ctx);
  }
  
  if (elementVisibility.magnifyingGlass) {
    magnifyingGlass.radius = parseInt(magnifyingGlassAngleSlider.value);
    magnifyingGlass.draw(ctx);
  }
  
  if (elementVisibility.magnifyingGlass2) {
    magnifyingGlass2.radius = parseInt(magnifyingGlassAngleSlider2.value);
    magnifyingGlass2.draw(ctx);
  }
  
  // Update particles speed from slider
  const newSpeed = speedSlider.value / 20;
  
  // Sort particles by z-index before drawing
  particles.sort((a, b) => a.zIndex - b.zIndex);
  
  // Update and draw particles
  let newParticles = [];
  particles = particles.filter(particle => {
    particle.update();
    particle.speed = newSpeed;
    
    if (elementVisibility.prism && prism.checkCollision(particle)) {
      const clonedParticles = particle.refract(prism.angle);
      if (clonedParticles) {
        newParticles.push(...clonedParticles);
        return false;
      }
    }
    
    if (elementVisibility.prism2 && prism2.checkCollision(particle)) {
      const clonedParticles = particle.refract(prism2.angle);
      if (clonedParticles) {
        newParticles.push(...clonedParticles);
        return false;
      }
    }
    
    if (elementVisibility.mirrorDome && mirrorDome.checkCollision(particle)) {
      const result = mirrorDome.reflect(particle);
      if (result.decompose) {
        result.colors.forEach((colorInfo) => {
          const clonedParticle = new ColorParticle(
            result.position.x,
            result.position.y,
            colorInfo.hex,
            result.speed
          );
          clonedParticle.isRefracted = true;
          clonedParticle.gravity = colorInfo.gravity;
          
          const baseAngle = Math.atan2(result.velocity.y, result.velocity.x);
          const finalAngle = baseAngle + colorInfo.angle;
          
          clonedParticle.velocity.x = result.speed * Math.cos(finalAngle);
          clonedParticle.velocity.y = result.speed * Math.sin(finalAngle);
          
          newParticles.push(clonedParticle);
        });
        
        // Removed updateColorInfo call here
        return false;
      }
    }
    
    if (elementVisibility.mirrorDome2 && mirrorDome2.checkCollision(particle)) {
      const result = mirrorDome2.reflect(particle);
      if (result.decompose) {
        result.colors.forEach((colorInfo) => {
          const clonedParticle = new ColorParticle(
            result.position.x,
            result.position.y,
            colorInfo.hex,
            result.speed
          );
          clonedParticle.isRefracted = true;
          clonedParticle.gravity = colorInfo.gravity;
          
          const baseAngle = Math.atan2(result.velocity.y, result.velocity.x);
          const finalAngle = baseAngle + colorInfo.angle;
          
          clonedParticle.velocity.x = result.speed * Math.cos(finalAngle);
          clonedParticle.velocity.y = result.speed * Math.sin(finalAngle);
          
          newParticles.push(clonedParticle);
        });
        
        // Removed updateColorInfo call here
        return false;
      }
    }
    
    if (elementVisibility.rectMirror && rectangularMirror.checkCollision(particle)) {
      const result = rectangularMirror.reflect(particle);
      if (result.decompose) {
        result.colors.forEach((colorInfo) => {
          const clonedParticle = new ColorParticle(
            result.position.x,
            result.position.y,
            colorInfo.hex,
            result.speed
          );
          clonedParticle.isRefracted = true;
          clonedParticle.gravity = colorInfo.gravity;
          
          const baseAngle = Math.atan2(result.velocity.y, result.velocity.x);
          const finalAngle = baseAngle + colorInfo.angle;
          
          clonedParticle.velocity.x = result.speed * Math.cos(finalAngle);
          clonedParticle.velocity.y = result.speed * Math.sin(finalAngle);
          
          newParticles.push(clonedParticle);
        });
        
        // Removed updateColorInfo call here
        return false;
      }
    }
    
    if (elementVisibility.rectMirror2 && rectangularMirror2.checkCollision(particle)) {
      const result = rectangularMirror2.reflect(particle);
      if (result.decompose) {
        result.colors.forEach((colorInfo) => {
          const clonedParticle = new ColorParticle(
            result.position.x,
            result.position.y,
            colorInfo.hex,
            result.speed
          );
          clonedParticle.isRefracted = true;
          clonedParticle.gravity = colorInfo.gravity;
          
          const baseAngle = Math.atan2(result.velocity.y, result.velocity.x);
          const finalAngle = baseAngle + colorInfo.angle;
          
          clonedParticle.velocity.x = result.speed * Math.cos(finalAngle);
          clonedParticle.velocity.y = result.speed * Math.sin(finalAngle);
          
          newParticles.push(clonedParticle);
        });
        
        // Removed updateColorInfo call here
        return false;
      }
    }
    
    if (elementVisibility.triangularMirror && triangularMirror.checkCollision(particle)) {
      const result = triangularMirror.reflect(particle);
      if (result.decompose) {
        result.colors.forEach((colorInfo) => {
          const clonedParticle = new ColorParticle(
            result.position.x,
            result.position.y,
            colorInfo.hex,
            result.speed
          );
          clonedParticle.isRefracted = true;
          clonedParticle.gravity = colorInfo.gravity;
          
          const baseAngle = Math.atan2(result.velocity.y, result.velocity.x);
          const finalAngle = baseAngle + colorInfo.angle;
          
          clonedParticle.velocity.x = result.speed * Math.cos(finalAngle);
          clonedParticle.velocity.y = result.speed * Math.sin(finalAngle);
          
          newParticles.push(clonedParticle);
        });
        
        // Removed updateColorInfo call here
        return false;
      }
    }
    
    if (elementVisibility.triangularMirror2 && triangularMirror2.checkCollision(particle)) {
      const result = triangularMirror2.reflect(particle);
      if (result.decompose) {
        result.colors.forEach((colorInfo) => {
          const clonedParticle = new ColorParticle(
            result.position.x,
            result.position.y,
            colorInfo.hex,
            result.speed
          );
          clonedParticle.isRefracted = true;
          clonedParticle.gravity = colorInfo.gravity;
          
          const baseAngle = Math.atan2(result.velocity.y, result.velocity.x);
          const finalAngle = baseAngle + colorInfo.angle;
          
          clonedParticle.velocity.x = result.speed * Math.cos(finalAngle);
          clonedParticle.velocity.y = result.speed * Math.sin(finalAngle);
          
          newParticles.push(clonedParticle);
        });
        
        // Removed updateColorInfo call here
        return false;
      }
    }
    
    if (elementVisibility.wall && wall.checkCollision(particle)) {
      particle.velocity.x = 0;
      particle.velocity.y = 0;
      particle.speed = 0;

      if (!particle.isFading) {
        particle.isFading = true;
        particle.fadeStartTime = performance.now();
      }
    }
    
    if (elementVisibility.wall2 && wall2.checkCollision(particle)) {
      particle.velocity.x = 0;
      particle.velocity.y = 0;
      particle.speed = 0;

      if (!particle.isFading) {
        particle.isFading = true;
        particle.fadeStartTime = performance.now();
      }
    }
    
    if (elementVisibility.segmentedWall && segmentedWall.checkCollision(particle)) {
      particle.velocity.x = 0;
      particle.velocity.y = 0;
      particle.speed = 0;

      if (!particle.isFading) {
        particle.isFading = true;
        particle.fadeStartTime = performance.now();
      }
    }
    
    if (elementVisibility.segmentedWall2 && segmentedWall2.checkCollision(particle)) {
      particle.velocity.x = 0;
      particle.velocity.y = 0;
      particle.speed = 0;

      if (!particle.isFading) {
        particle.isFading = true;
        particle.fadeStartTime = performance.now();
      }
    }
    
    if (elementVisibility.coloredWall && coloredWall.checkCollision(particle)) {
      const interaction = coloredWall.handleParticleCollision(particle);
      if (interaction === 'absorb') {
        particle.velocity.x = 0;
        particle.velocity.y = 0;
        particle.speed = 0;
        if (!particle.isFading) {
          particle.isFading = true;
          particle.fadeStartTime = performance.now();
        }
      } else { // reflect
        const normalAngle = coloredWall.angle * Math.PI / 180;
        const normalX = Math.cos(normalAngle);
        const normalY = Math.sin(normalAngle);
        const dot = particle.velocity.x * normalX + particle.velocity.y * normalY;
        particle.velocity.x = particle.velocity.x - 2 * dot * normalX;
        particle.velocity.y = particle.velocity.y - 2 * dot * normalY;
      }
    }
    
    if (elementVisibility.coloredWall2 && coloredWall2.checkCollision(particle)) {
      const interaction = coloredWall2.handleParticleCollision(particle);
      if (interaction === 'absorb') {
        particle.velocity.x = 0;
        particle.velocity.y = 0;
        particle.speed = 0;
        if (!particle.isFading) {
          particle.isFading = true;
          particle.fadeStartTime = performance.now();
        }
      } else { // reflect
        const normalAngle = coloredWall2.angle * Math.PI / 180;
        const normalX = Math.cos(normalAngle);
        const normalY = Math.sin(normalAngle);
        const dot = particle.velocity.x * normalX + particle.velocity.y * normalY;
        particle.velocity.x = particle.velocity.x - 2 * dot * normalX;
        particle.velocity.y = particle.velocity.y - 2 * dot * normalY;
      }
    }
    
    if (elementVisibility.magnifyingGlass && magnifyingGlass.checkCollision(particle)) {
      const result = magnifyingGlass.handleParticle(particle);

      if (result.remove) {
        return false; // Remove the particle
      }

      if (!particle.inMagnifyingGlass) {
        particle.inMagnifyingGlass = true;
        particle.entryTimeInMagnifyingGlass = performance.now();
      } else {
        const timeInMagnifyingGlass = performance.now() - particle.entryTimeInMagnifyingGlass;
        if (timeInMagnifyingGlass >= 1000) {
          return false; // Remove particle
        }
      }
    } else if (particle.inMagnifyingGlass) {
      particle.inMagnifyingGlass = false;
      particle.entryTimeInMagnifyingGlass = null;
    }
    
    if (elementVisibility.magnifyingGlass2 && magnifyingGlass2.checkCollision(particle)) {
      const result = magnifyingGlass2.handleParticle(particle);

      if (result.remove) {
        return false;
      }

      if (!particle.inMagnifyingGlass) {
        particle.inMagnifyingGlass = true;
        particle.entryTimeInMagnifyingGlass = performance.now();
      } else {
        const timeInMagnifyingGlass = performance.now() - particle.entryTimeInMagnifyingGlass;
        if (timeInMagnifyingGlass >= 1000) {
          return false;
        }
      }
    } else if (particle.inMagnifyingGlass) {
      particle.inMagnifyingGlass = false;
      particle.entryTimeInMagnifyingGlass = null;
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
    
    // Only draw trails if enabled
    if (trailToggle.checked) {
      trailCtx.save();
      trailCtx.globalAlpha = 0.3; 
      trailCtx.globalCompositeOperation = 'source-over';
      trailCtx.beginPath();
      trailCtx.arc(particle.x, particle.y, 1.5, 0, Math.PI * 2);
      trailCtx.fillStyle = particle.color;
      trailCtx.fill();
      trailCtx.restore();
    }
    
    // Draw particle on main canvas
    particle.draw(ctx);
    
    // Remove particles that are off screen
    return particle.isOnScreen(canvas.width, canvas.height);
  });
  
  // Add the new colored particles
  particles.push(...newParticles);
  
  // Update particles for both light sources
  if (elementVisibility.lightSource && Math.random() < 0.95) {
    createParticles(lightSource, intensitySlider, speedSlider, lightAngleSlider);
  }
  
  if (elementVisibility.lightSource2 && Math.random() < 0.95) {
    createParticles(lightSource2, intensity2Slider, speed2Slider, light2AngleSlider);
  }

  requestAnimationFrame(update);
}

// Update createParticles function to handle multiple light sources
function createParticles(source, intensitySlider, speedSlider, angleSlider) {
  const intensity = (intensitySlider.value / 100) * 5;
  const particleCount = Math.floor(intensity * 3);
  const baseSpeed = speedSlider.value / 20;
  
  const lightAngle = (angleSlider.value * Math.PI) / 180;
  
  for (let i = 0; i < particleCount; i++) {
    const speedVariation = baseSpeed * 0.2;
    const randomSpeed = baseSpeed + (Math.random() * speedVariation * 2 - speedVariation);
    
    const particle = new ColorParticle(
      source.x,
      source.y + (Math.random() * 45 - 23),
      'white',
      randomSpeed
    );
    
    particle.velocity.x = randomSpeed * Math.cos(lightAngle);
    particle.velocity.y = randomSpeed * Math.sin(lightAngle);
    
    particles.push(particle);
  }
}

// Event listeners
resetBtn.addEventListener('click', () => {
  particles = [];
  prism.x = 300;
  prism.y = canvas.height / 2;
  angleSlider.value = 45;
  mirrorAngleSlider.value = 0; 
  rectMirrorAngleSlider.value = 0;
  trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
});

canvas.addEventListener('mousedown', (e) => {
  const point = getCanvasPoint(e);
  
  if (elementVisibility.prism && prism.containsPoint(point.x, point.y)) {
    isDraggingPrism = true;
    dragOffset.x = point.x - prism.x;
    dragOffset.y = point.y - prism.y;
  }
  
  if (elementVisibility.lightSource) {
    const dx = point.x - lightSource.x;
    const dy = point.y - lightSource.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < lightSource.radius * 2) {
      isDraggingLight = true;
      dragOffset.x = point.x - lightSource.x;
      dragOffset.y = point.y - lightSource.y;
    }
  }
  
  if (elementVisibility.wall && wall.containsPoint(point.x, point.y)) {
    isDraggingWall = true;
    dragOffset.x = point.x - wall.x;
    dragOffset.y = point.y - wall.y;
  }
  
  if (elementVisibility.mirrorDome && mirrorDome.containsPoint(point.x, point.y)) {
    isDraggingMirror = true;
    dragOffset.x = point.x - mirrorDome.x;
    dragOffset.y = point.y - mirrorDome.y;
  }
  
  if (elementVisibility.rectMirror && rectangularMirror.containsPoint(point.x, point.y)) {
    isDraggingRectMirror = true;
    dragOffset.x = point.x - rectangularMirror.x;
    dragOffset.y = point.y - rectangularMirror.y;
  }
  
  if (elementVisibility.segmentedWall && segmentedWall.containsPoint(point.x, point.y)) {
    isDraggingSegmentedWall = true;
    dragOffset.x = point.x - segmentedWall.x;
    dragOffset.y = point.y - segmentedWall.y;
  }
  
  if (elementVisibility.triangularMirror && triangularMirror.containsPoint(point.x, point.y)) {
    isDraggingTriangularMirror = true;
    dragOffset.x = point.x - triangularMirror.x;
    dragOffset.y = point.y - triangularMirror.y;
  }
  
  if (elementVisibility.prism2 && prism2.containsPoint(point.x, point.y)) {
    isDraggingPrism2 = true;
    dragOffset.x = point.x - prism2.x;
    dragOffset.y = point.y - prism2.y;
  }
  
  if (elementVisibility.lightSource2) {
    const dx = point.x - lightSource2.x;
    const dy = point.y - lightSource2.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < lightSource2.radius * 2) {
      isDraggingLight2 = true;
      dragOffset.x = point.x - lightSource2.x;
      dragOffset.y = point.y - lightSource2.y;
    }
  }
  
  if (elementVisibility.wall2 && wall2.containsPoint(point.x, point.y)) {
    isDraggingWall2 = true;
    dragOffset.x = point.x - wall2.x;
    dragOffset.y = point.y - wall2.y;
  }
  
  if (elementVisibility.mirrorDome2 && mirrorDome2.containsPoint(point.x, point.y)) {
    isDraggingMirror2 = true;
    dragOffset.x = point.x - mirrorDome2.x;
    dragOffset.y = point.y - mirrorDome2.y;
  }
  
  if (elementVisibility.rectMirror2 && rectangularMirror2.containsPoint(point.x, point.y)) {
    isDraggingRectMirror2 = true;
    dragOffset.x = point.x - rectangularMirror2.x;
    dragOffset.y = point.y - rectangularMirror2.y;
  }
  
  if (elementVisibility.segmentedWall2 && segmentedWall2.containsPoint(point.x, point.y)) {
    isDraggingSegmentedWall2 = true;
    dragOffset.x = point.x - segmentedWall2.x;
    dragOffset.y = point.y - segmentedWall2.y;
  }
  
  if (elementVisibility.triangularMirror2 && triangularMirror2.containsPoint(point.x, point.y)) {
    isDraggingTriangularMirror2 = true;
    dragOffset.x = point.x - triangularMirror2.x;
    dragOffset.y = point.y - triangularMirror2.y;
  }
  
  if (elementVisibility.coloredWall && coloredWall.containsPoint(point.x, point.y)) {
    isDraggingColoredWall = true;
    dragOffset.x = point.x - coloredWall.x;
    dragOffset.y = point.y - coloredWall.y;
  }
  
  if (elementVisibility.coloredWall2 && coloredWall2.containsPoint(point.x, point.y)) {
    isDraggingColoredWall2 = true;
    dragOffset.x = point.x - coloredWall2.x;
    dragOffset.y = point.y - coloredWall2.y;
  }
  
  if (elementVisibility.magnifyingGlass && magnifyingGlass.containsPoint(point.x, point.y)) {
    isDraggingMagnifyingGlass = true;
    dragOffset.x = point.x - magnifyingGlass.x;
    dragOffset.y = point.y - magnifyingGlass.y;
  }
  
  if (elementVisibility.magnifyingGlass2 && magnifyingGlass2.containsPoint(point.x, point.y)) {
    isDraggingMagnifyingGlass2 = true;
    dragOffset.x = point.x - magnifyingGlass2.x;
    dragOffset.y = point.y - magnifyingGlass2.y;
  }
  
  updateCursor(point.x, point.y);
});

// Update the cursor function to respect visibility
function updateCursor(x, y) {
  const isPrismHovered = elementVisibility.prism && prism.containsPoint(x, y);
  const dx = x - lightSource.x;
  const dy = y - lightSource.y;
  const isLightHovered = elementVisibility.lightSource && Math.sqrt(dx * dx + dy * dy) < lightSource.radius * 2;
  const isWallHovered = elementVisibility.wall && wall.containsPoint(x, y);
  const isMirrorHovered = elementVisibility.mirrorDome && mirrorDome.containsPoint(x, y);
  const isRectMirrorHovered = elementVisibility.rectMirror && rectangularMirror.containsPoint(x, y);
  const isSegmentedWallHovered = elementVisibility.segmentedWall && segmentedWall.containsPoint(x, y);
  const isTriangularMirrorHovered = elementVisibility.triangularMirror && triangularMirror.containsPoint(x, y);
  
  const isPrism2Hovered = elementVisibility.prism2 && prism2.containsPoint(x, y);
  const dx2 = x - lightSource2.x;
  const dy2 = y - lightSource2.y;
  const isLight2Hovered = elementVisibility.lightSource2 && Math.sqrt(dx2 * dx2 + dy2 * dy2) < lightSource2.radius * 2;
  const isWall2Hovered = elementVisibility.wall2 && wall2.containsPoint(x, y);
  const isMirror2Hovered = elementVisibility.mirrorDome2 && mirrorDome2.containsPoint(x, y);
  const isRectMirror2Hovered = elementVisibility.rectMirror2 && rectangularMirror2.containsPoint(x, y);
  const isSegmentedWall2Hovered = elementVisibility.segmentedWall2 && segmentedWall2.containsPoint(x, y);
  const isTriangularMirror2Hovered = elementVisibility.triangularMirror2 && triangularMirror2.containsPoint(x, y);
  const isColoredWallHovered = elementVisibility.coloredWall && coloredWall.containsPoint(x, y);
  const isColoredWall2Hovered = elementVisibility.coloredWall2 && coloredWall2.containsPoint(x, y);
  const isMagnifyingGlassHovered = elementVisibility.magnifyingGlass && magnifyingGlass.containsPoint(x, y);
  const isMagnifyingGlass2Hovered = elementVisibility.magnifyingGlass2 && magnifyingGlass2.containsPoint(x, y);
  
  if (isDraggingPrism || isDraggingPrism2 || isDraggingLight || isDraggingLight2 || isDraggingWall || isDraggingWall2 || isDraggingMirror || isDraggingMirror2 || isDraggingRectMirror || isDraggingRectMirror2 || isDraggingSegmentedWall || isDraggingSegmentedWall2 || isDraggingTriangularMirror || isDraggingTriangularMirror2 || isDraggingColoredWall || isDraggingColoredWall2 || isDraggingMagnifyingGlass || isDraggingMagnifyingGlass2) {
    canvas.style.cursor = 'grabbing';
  } else if (isPrismHovered || isLightHovered || isWallHovered || isMirrorHovered || isRectMirrorHovered || isSegmentedWallHovered || isTriangularMirrorHovered || isPrism2Hovered || isLight2Hovered || isWall2Hovered || isMirror2Hovered || isRectMirror2Hovered || isSegmentedWall2Hovered || isTriangularMirror2Hovered || isColoredWallHovered || isColoredWall2Hovered || isMagnifyingGlassHovered || isMagnifyingGlass2Hovered) {
    canvas.style.cursor = 'grab';
  } else {
    canvas.style.cursor = 'default';
  }
}

canvas.addEventListener('mousemove', (e) => {
  const point = getCanvasPoint(e);
  
  if (isDraggingPrism) {
    prism.x = point.x - dragOffset.x;
    prism.y = point.y - dragOffset.y;
    prism.x = Math.max(prism.size, Math.min(canvas.width - prism.size, prism.x));
    prism.y = Math.max(prism.size, Math.min(canvas.height - prism.size, prism.y));
  }
  
  if (isDraggingLight) {
    lightSource.x = point.x - dragOffset.x;
    lightSource.y = point.y - dragOffset.y;
    lightSource.x = Math.max(lightSource.radius, Math.min(canvas.width - lightSource.radius, lightSource.x));
    lightSource.y = Math.max(lightSource.radius, Math.min(canvas.height - lightSource.radius, lightSource.y));
  }
  
  if (isDraggingWall) {
    wall.x = point.x - dragOffset.x;
    wall.y = point.y - dragOffset.y;
    wall.x = Math.max(wall.width/2, Math.min(canvas.width - wall.width/2, wall.x));
    wall.y = Math.max(wall.height/2, Math.min(canvas.height - wall.height/2, wall.y));
  }
  
  if (isDraggingMirror) {
    mirrorDome.x = point.x - dragOffset.x;
    mirrorDome.y = point.y - dragOffset.y;
    mirrorDome.x = Math.max(mirrorDome.radius, Math.min(canvas.width - mirrorDome.radius, mirrorDome.x));
    mirrorDome.y = Math.max(mirrorDome.radius, Math.min(canvas.height - mirrorDome.radius, mirrorDome.y));
  }
  
  if (isDraggingRectMirror) {
    rectangularMirror.x = point.x - dragOffset.x;
    rectangularMirror.y = point.y - dragOffset.y;
    rectangularMirror.x = Math.max(rectangularMirror.width/2, Math.min(canvas.width - rectangularMirror.width/2, rectangularMirror.x));
    rectangularMirror.y = Math.max(rectangularMirror.height/2, Math.min(canvas.height - rectangularMirror.height/2, rectangularMirror.y));
  }
  
  if (isDraggingSegmentedWall) {
    segmentedWall.x = point.x - dragOffset.x;
    segmentedWall.y = point.y - dragOffset.y;
    const totalHeight = segmentedWall.segmentHeight * 3 + segmentedWall.spacing * 2;
    segmentedWall.x = Math.max(segmentedWall.segmentWidth/2, Math.min(canvas.width - segmentedWall.segmentWidth/2, segmentedWall.x));
    segmentedWall.y = Math.max(totalHeight/2, Math.min(canvas.height - totalHeight/2, segmentedWall.y));
  }
  
  if (isDraggingTriangularMirror) {
    triangularMirror.x = point.x - dragOffset.x;
    triangularMirror.y = point.y - dragOffset.y;
    triangularMirror.x = Math.max(triangularMirror.size/2, Math.min(canvas.width - triangularMirror.size/2, triangularMirror.x));
    triangularMirror.y = Math.max(triangularMirror.size/2, Math.min(canvas.height - triangularMirror.size/2, triangularMirror.y));
  }
  
  if (isDraggingPrism2) {
    prism2.x = point.x - dragOffset.x;
    prism2.y = point.y - dragOffset.y;
    prism2.x = Math.max(prism2.size, Math.min(canvas.width - prism2.size, prism2.x));
    prism2.y = Math.max(prism2.size, Math.min(canvas.height - prism2.size, prism2.y));
  }
  
  if (isDraggingLight2) {
    lightSource2.x = point.x - dragOffset.x;
    lightSource2.y = point.y - dragOffset.y;
    lightSource2.x = Math.max(lightSource2.radius, Math.min(canvas.width - lightSource2.radius, lightSource2.x));
    lightSource2.y = Math.max(lightSource2.radius, Math.min(canvas.height - lightSource2.radius, lightSource2.y));
  }
  
  if (isDraggingWall2) {
    wall2.x = point.x - dragOffset.x;
    wall2.y = point.y - dragOffset.y;
    wall2.x = Math.max(wall2.width/2, Math.min(canvas.width - wall2.width/2, wall2.x));
    wall2.y = Math.max(wall2.height/2, Math.min(canvas.height - wall2.height/2, wall2.y));
  }
  
  if (isDraggingMirror2) {
    mirrorDome2.x = point.x - dragOffset.x;
    mirrorDome2.y = point.y - dragOffset.y;
    mirrorDome2.x = Math.max(mirrorDome2.radius, Math.min(canvas.width - mirrorDome2.radius, mirrorDome2.x));
    mirrorDome2.y = Math.max(mirrorDome2.radius, Math.min(canvas.height - mirrorDome2.radius, mirrorDome2.y));
  }
  
  if (isDraggingRectMirror2) {
    rectangularMirror2.x = point.x - dragOffset.x;
    rectangularMirror2.y = point.y - dragOffset.y;
    rectangularMirror2.x = Math.max(rectangularMirror2.width/2, Math.min(canvas.width - rectangularMirror2.width/2, rectangularMirror2.x));
    rectangularMirror2.y = Math.max(rectangularMirror2.height/2, Math.min(canvas.height - rectangularMirror2.height/2, rectangularMirror2.y));
  }
  
  if (isDraggingSegmentedWall2) {
    segmentedWall2.x = point.x - dragOffset.x;
    segmentedWall2.y = point.y - dragOffset.y;
    const totalHeight = segmentedWall2.segmentHeight * 3 + segmentedWall2.spacing * 2;
    segmentedWall2.x = Math.max(segmentedWall2.segmentWidth/2, Math.min(canvas.width - segmentedWall2.segmentWidth/2, segmentedWall2.x));
    segmentedWall2.y = Math.max(totalHeight/2, Math.min(canvas.height - totalHeight/2, segmentedWall2.y));
  }
  
  if (isDraggingTriangularMirror2) {
    triangularMirror2.x = point.x - dragOffset.x;
    triangularMirror2.y = point.y - dragOffset.y;
    triangularMirror2.x = Math.max(triangularMirror2.size/2, Math.min(canvas.width - triangularMirror2.size/2, triangularMirror2.x));
    triangularMirror2.y = Math.max(triangularMirror2.size/2, Math.min(canvas.height - triangularMirror2.size/2, triangularMirror2.y));
  }
  
  if (isDraggingColoredWall) {
    coloredWall.x = point.x - dragOffset.x;
    coloredWall.y = point.y - dragOffset.y;
    coloredWall.x = Math.max(coloredWall.width/2, Math.min(canvas.width - coloredWall.width/2, coloredWall.x));
    coloredWall.y = Math.max(coloredWall.height/2, Math.min(canvas.height - coloredWall.height/2, coloredWall.y));
  }
  
  if (isDraggingColoredWall2) {
    coloredWall2.x = point.x - dragOffset.x;
    coloredWall2.y = point.y - dragOffset.y;
    coloredWall2.x = Math.max(coloredWall2.width/2, Math.min(canvas.width - coloredWall2.width/2, coloredWall2.x));
    coloredWall2.y = Math.max(coloredWall2.height/2, Math.min(canvas.height - coloredWall2.height/2, coloredWall2.y));
  }
  
  if (isDraggingMagnifyingGlass) {
    magnifyingGlass.x = point.x - dragOffset.x;
    magnifyingGlass.y = point.y - dragOffset.y;
    magnifyingGlass.x = Math.max(magnifyingGlass.radius, Math.min(canvas.width - magnifyingGlass.radius, magnifyingGlass.x));
    magnifyingGlass.y = Math.max(magnifyingGlass.radius, Math.min(canvas.height - magnifyingGlass.radius, magnifyingGlass.y));
  }
  
  if (isDraggingMagnifyingGlass2) {
    magnifyingGlass2.x = point.x - dragOffset.x;
    magnifyingGlass2.y = point.y - dragOffset.y;
    magnifyingGlass2.x = Math.max(magnifyingGlass2.radius, Math.min(canvas.width - magnifyingGlass2.radius, magnifyingGlass2.x));
    magnifyingGlass2.y = Math.max(magnifyingGlass2.radius, Math.min(canvas.height - magnifyingGlass2.radius, magnifyingGlass2.y));
  }
  
  updateCursor(point.x, point.y);
});

canvas.addEventListener('mouseup', () => {
  isDraggingPrism = false;
  isDraggingPrism2 = false;
  isDraggingLight = false;
  isDraggingLight2 = false;
  isDraggingWall = false;
  isDraggingWall2 = false;
  isDraggingMirror = false;
  isDraggingMirror2 = false;
  isDraggingRectMirror = false;
  isDraggingRectMirror2 = false;
  isDraggingSegmentedWall = false;
  isDraggingSegmentedWall2 = false;
  isDraggingTriangularMirror = false;
  isDraggingTriangularMirror2 = false;
  isDraggingColoredWall = false;
  isDraggingColoredWall2 = false;
  isDraggingMagnifyingGlass = false;
  isDraggingMagnifyingGlass2 = false;
  updateCursor(0, 0);
});

// Add event listener for mouse leaving canvas
canvas.addEventListener('mouseleave', () => {
  isDraggingPrism = false;
  isDraggingPrism2 = false;
  isDraggingLight = false;
  isDraggingLight2 = false;
  isDraggingWall = false;
  isDraggingWall2 = false;
  isDraggingMirror = false;
  isDraggingMirror2 = false;
  isDraggingRectMirror = false;
  isDraggingRectMirror2 = false;
  isDraggingSegmentedWall = false;
  isDraggingSegmentedWall2 = false;
  isDraggingTriangularMirror = false;
  isDraggingTriangularMirror2 = false;
  isDraggingColoredWall = false;
  isDraggingColoredWall2 = false;
  isDraggingMagnifyingGlass = false;
  isDraggingMagnifyingGlass2 = false;
  canvas.style.cursor = 'default';
});

// Start simulation
update();