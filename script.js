import { ColorParticle } from './colorParticle.js';
import { LightSource } from './lightSource.js';
import { Prism } from './prism.js';
import { Wall, SegmentedWall, ColoredWall } from './wall.js';
import { MirrorDome, RectangularMirror, TriangularMirror } from './mirror.js';
import { MagnifyingGlass } from './magnifyingGlass.js';
import { WaterTube } from './waterTube.js';
import { SpinningCircle } from './spinningCircle.js';
import { PhotoSensor } from './photoSensor.js';
import { ThermalVision } from './thermalVision.js';
import { InfraredFilter } from './infraredFilter.js';
import { OpticalMount } from './opticalMount.js';
import { WavelengthDetector } from './waveleghtDetector.js';
import { LightCentrifuge } from './lightCentrifuge.js';
import { GravitationalField } from './gravitationalField.js';

// Spectrum handling
function wavelengthToHex(wavelength) {
    if (wavelength <= 380) return '#000000'; // Ultraviolet range (appears black)
    if (wavelength >= 750) return '#000000'; // Infrared range (appears black)
    
    let r, g, b;
    if (wavelength >= 380 && wavelength < 440) {
        r = -(wavelength - 440) / (440 - 380);
        g = 0.0;
        b = 1.0;
    } else if (wavelength >= 440 && wavelength < 490) {
        r = 0.0;
        g = (wavelength - 440) / (490 - 440);
        b = 1.0;
    } else if (wavelength >= 490 && wavelength < 510) {
        r = 0.0;
        g = 1.0;
        b = -(wavelength - 510) / (510 - 490);
    } else if (wavelength >= 510 && wavelength < 580) {
        r = (wavelength - 510) / (580 - 510);
        g = 1.0;
        b = 0.0;
    } else if (wavelength >= 580 && wavelength < 645) {
        r = 1.0;
        g = -(wavelength - 645) / (645 - 580);
        b = 0.0;
    } else if (wavelength >= 645 && wavelength <= 780) {
        r = 1.0;
        g = 0.0;
        b = 0.0;
    } else {
        r = 0; g = 0; b = 0;
    }

    const toHex = (c) => {
        const h = Math.round(c * 255).toString(16);
        return h.length === 1 ? '0' + h : h;
    };
    return '#' + toHex(r) + toHex(g) + toHex(b);
}

// Global simulation state
window.angleDifferentiation = 1.0;
window.particleSize = 1.0;
window.particleBlur = 0;
window.particleWavyness = 0;
window.particleWavynessUnion = 0;
window.enableInfrared = false;
window.showTrails = true;
window.highQuality = false;
window.hideConnections = false;

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d', { alpha: false });

let particles = [];
const elements = [];
let lastTimestamp = 0;
let selectedElement = null;
let isDragging = false;
let dragOffset = { x: 0, y: 0 };

// Resize handling
function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// UI State & Controls initialization
const controlsMap = new Map();
const togglesMap = new Map();

function initControls() {
  // Setup generic slider value updates and popup positioning logic
  document.querySelectorAll('input[type="range"]').forEach(slider => {
    slider.addEventListener('input', (e) => {
      const valSpan = e.target.parentElement.querySelector('.value');
      if (valSpan) valSpan.textContent = e.target.value;
    });
  });

  // Global Settings sliders
  const setupGlobalSlider = (id, targetKey, valueClass) => {
    const slider = document.getElementById(id);
    if (!slider) return;
    slider.addEventListener('input', (e) => {
      window[targetKey] = parseFloat(e.target.value);
      const span = document.querySelector('.' + valueClass);
      if (span) span.textContent = e.target.value;
    });
  };

  setupGlobalSlider('angleDiffSlider', 'angleDifferentiation', 'angle-diff-value');
  setupGlobalSlider('particleSizeSlider', 'particleSize', 'particle-size-value');
  setupGlobalSlider('particleBlurSlider', 'particleBlur', 'particle-blur-value');
  setupGlobalSlider('particleWavynessSlider', 'particleWavyness', 'particle-wavyness-value');
  setupGlobalSlider('particleWavynessUnionSlider', 'particleWavynessUnion', 'particle-wavyness-union-value');

  // Checkboxes
  const setupToggle = (id, targetKey) => {
    const cb = document.getElementById(id);
    if (!cb) return;
    cb.addEventListener('change', (e) => {
      window[targetKey] = e.target.checked;
    });
  };
  setupToggle('infraredToggle', 'enableInfrared');
  setupToggle('trailToggle', 'showTrails');
  setupToggle('highQualityToggle', 'highQuality');
  setupToggle('hideConnectionsToggle', 'hideConnections');
  
  // Element Menu
  const elementsBtn = document.getElementById('elementsBtn');
  const elementsMenu = document.querySelector('.elements-menu');
  elementsBtn.addEventListener('click', () => elementsMenu.classList.toggle('hidden'));

  // Settings Menu
  const settingsBtn = document.getElementById('settingsBtn');
  const settingsModal = document.querySelector('.settings-modal');
  settingsBtn.addEventListener('click', () => settingsModal.classList.toggle('hidden'));
  settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) settingsModal.classList.add('hidden');
  });
}

// Spawning basic elements
function spawnElement(Type, x, y, id, baseParams = []) {
  const el = new Type(x, y, ...baseParams);
  el.id = id;
  elements.push(el);
  
  // Link to UI toggle
  const toggle = document.getElementById(id + 'Toggle');
  if (toggle) {
    toggle.addEventListener('change', (e) => {
      el.active = e.target.checked;
      if (!el.active && selectedElement === el) hideControls();
    });
    el.active = toggle.checked;
  } else {
    el.active = true;
  }

  // Link to Popup Controls
  const controls = document.getElementById(id + 'Controls');
  if (controls) {
    controlsMap.set(el, controls);
    setupElementSpecificControls(el, controls);
  }
}

function setupElementSpecificControls(el, popup) {
  // Generic handler for sliders in popups
  popup.querySelectorAll('input').forEach(input => {
    input.addEventListener('input', (e) => {
      const val = e.target.type === 'checkbox' ? e.target.checked : parseFloat(e.target.value);
      if (input.classList.contains('direction-slider')) el.angle = val;
      if (input.classList.contains('rotation-slider')) el.angle = val;
      if (input.classList.contains('size-slider')) el.radius = val || el.size;
      if (input.classList.contains('width-slider')) el.width = val;
      if (input.classList.contains('height-slider')) el.height = val;
      if (input.classList.contains('rate-slider')) el.increaseRate = val;
      if (input.classList.contains('intensity-slider')) el.intensity = val;
      if (input.classList.contains('speed-slider')) el.spinSpeed = val || el.speed;
      if (input.classList.contains('opacity-slider')) el.opacity = val / 100;
      if (input.classList.contains('brightness-slider')) el.brightness = val / 100;
    });
  });

  popup.querySelectorAll('select').forEach(sel => {
    sel.addEventListener('change', (e) => {
      el.color = e.target.value;
      if (el instanceof ColoredWall) el.wavelength = el.getWavelengthFromColor(el.color);
    });
  });
}

function initElements() {
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;

  // Initialize all types from Registry (simulated here for brevity)
  spawnElement(LightSource, 100, centerY, 'lightSource');
  spawnElement(Prism, centerX, centerY, 'prism');
  spawnElement(Wall, centerX + 200, centerY, 'wall', [20, 200]);
  spawnElement(GravitationalField, centerX - 200, centerY, 'gravitationalField');
  spawnElement(MirrorDome, centerX, centerY - 200, 'mirrorDome');
  spawnElement(RectangularMirror, centerX + 300, centerY - 100, 'rectMirror');
  spawnElement(MagnifyingGlass, centerX, centerY + 200, 'magnifyingGlass');
  spawnElement(SpinningCircle, centerX + 150, centerY + 150, 'spinningCircle');
  spawnElement(PhotoSensor, centerX - 150, centerY + 150, 'photoSensor');
  spawnElement(LightCentrifuge, centerX - 300, centerY - 100, 'lightCentrifuge');
  // ... more as needed by index.html toggles
}

function hideControls() {
  controlsMap.forEach(c => c.classList.add('hidden'));
  selectedElement = null;
}

// Animation Loop
function update(timestamp) {
  const deltaTime = timestamp - lastTimestamp;
  lastTimestamp = timestamp;

  // Draw background / Trails
  if (window.showTrails) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // Update Elements (attachments, rotations, etc.)
  elements.forEach(el => {
    if (!el.active) return;
    
    // Gravitational Field Logic
    if (el instanceof GravitationalField) {
      particles.forEach(p => {
        if (el.containsPoint(p.x, p.y)) {
          // Progressive change based on deltaTime (ms)
          const deltaChange = el.increaseRate * (deltaTime / 1000);
          p.wavelength += deltaChange;
          // Clamp wavelength range 300nm - 800nm
          p.wavelength = Math.max(300, Math.min(800, p.wavelength));
          p.color = wavelengthToHex(p.wavelength);
        }
      });
    }

    // PhotoSensor / WaterTube color averages
    if (el.updateParticleCount) el.updateParticleCount(particles);
    if (el.updateParticles) el.updateParticles(particles, timestamp);
    if (el.updateAverage) el.updateAverage(particles);

    el.draw(ctx);
  });

  // Spawn from Light Sources
  elements.forEach(el => {
    if (el.active && el instanceof LightSource) {
      const spawnCount = Math.floor((el.intensity || 20) / 4);
      for(let i=0; i<spawnCount; i++) {
        const p = new ColorParticle(el.x, el.y, el.color, el.speed || 90);
        const ang = (el.angle * Math.PI) / 180;
        p.velocity.x = Math.cos(ang) * p.speed * 0.05;
        p.velocity.y = Math.sin(ang) * p.speed * 0.05;
        particles.push(p);
      }
    }
  });

  // Update Particles
  particles = particles.filter(p => {
    p.update();
    
    // Check collisions with all active elements
    for(const el of elements) {
      if (!el.active) continue;

      if (el instanceof Prism && el.checkCollision(p)) {
        const newOnes = el.refract(el.angle);
        if (newOnes) {
          particles.push(...newOnes);
          return false; // original is gone
        }
      }

      if (el instanceof Wall && el.checkCollision(p)) {
        if (el instanceof ColoredWall) {
          const res = el.handleParticleCollision(p);
          if (res.action === 'absorb') return false;
          if (res.action === 'reflect') el.checkCollision(p); // bounce logic handled by script usually
        }
        // Basic bounce for non-colored wall
        const dx = p.x - el.x;
        const dy = p.y - el.y;
        p.velocity.x *= -1; p.velocity.y *= -1; // Very primitive bounce
        p.touchedOtherElement = true;
      }

      if (el instanceof MagnifyingGlass && el.checkCollision(p)) {
        const res = el.handleParticle(p);
        if (res && res.remove) return false;
      }

      if (el instanceof LightCentrifuge && el.checkCollision(p)) {
        const captured = el.captureParticle(p);
        if (!captured) return false;
      }
    }

    p.draw(ctx);
    
    // Bounds check
    return p.x > -100 && p.x < canvas.width + 100 && p.y > -100 && p.y < canvas.height + 100;
  });

  requestAnimationFrame(update);
}

// Interactions
canvas.addEventListener('mousedown', (e) => {
  const x = e.clientX;
  const y = e.clientY;
  
  for (let i = elements.length - 1; i >= 0; i--) {
    const el = elements[i];
    if (el.active && el.containsPoint(x, y)) {
      selectedElement = el;
      isDragging = true;
      dragOffset.x = x - el.x;
      dragOffset.y = y - el.y;
      
      // Show Controls
      hideControls();
      const popup = controlsMap.get(el);
      if (popup) {
        popup.classList.remove('hidden');
        popup.style.left = Math.min(window.innerWidth - 220, x) + 'px';
        popup.style.top = Math.max(10, y - 100) + 'px';
      }
      return;
    }
  }
  hideControls();
});

window.addEventListener('mousemove', (e) => {
  if (isDragging && selectedElement) {
    selectedElement.x = e.clientX - dragOffset.x;
    selectedElement.y = e.clientY - dragOffset.y;
  }
});

window.addEventListener('mouseup', () => {
  isDragging = false;
});

initControls();
initElements();
requestAnimationFrame(update);