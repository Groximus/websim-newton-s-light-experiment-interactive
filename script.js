import { ColorParticle } from './colorParticle.js';
import { LightSource } from './lightSource.js';
import { Prism } from './prism.js';
import { Wall, SegmentedWall, ColoredWall } from './wall.js';
import { MirrorDome, RectangularMirror, TriangularMirror } from './mirror.js';
import { MagnifyingGlass } from './magnifyingGlass.js';
import { WaterTube } from './waterTube.js';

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
  
  lightSource3.x *= widthRatio;
  lightSource3.y *= heightRatio;
  
  prism.x *= widthRatio;
  prism.y *= heightRatio;
  
  prism2.x *= widthRatio;
  prism2.y *= heightRatio;
  
  prism3.x *= widthRatio;
  prism3.y *= heightRatio;
  
  wall.x *= widthRatio;
  wall.y *= heightRatio;
  
  wall2.x *= widthRatio;
  wall2.y *= heightRatio;
  
  wall3.x *= widthRatio;
  wall3.y *= heightRatio;
  
  mirrorDome.x *= widthRatio;
  mirrorDome.y *= heightRatio;
  
  mirrorDome2.x *= widthRatio;
  mirrorDome2.y *= heightRatio;
  
  mirrorDome3.x *= widthRatio;
  mirrorDome3.y *= heightRatio;
  
  rectangularMirror.x *= widthRatio;
  rectangularMirror.y *= heightRatio;
  
  rectangularMirror2.x *= widthRatio;
  rectangularMirror2.y *= heightRatio;
  
  rectangularMirror3.x *= widthRatio;
  rectangularMirror3.y *= heightRatio;
  
  segmentedWall.x *= widthRatio;
  segmentedWall.y *= heightRatio;
  
  segmentedWall2.x *= widthRatio;
  segmentedWall2.y *= heightRatio;
  
  segmentedWall3.x *= widthRatio;
  segmentedWall3.y *= heightRatio;
  
  triangularMirror.x *= widthRatio;
  triangularMirror.y *= heightRatio;
  
  triangularMirror2.x *= widthRatio;
  triangularMirror2.y *= heightRatio;
  
  triangularMirror3.x *= widthRatio;
  triangularMirror3.y *= heightRatio;
  
  coloredWall.x *= widthRatio;
  coloredWall.y *= heightRatio;
  coloredWall2.x *= widthRatio;
  coloredWall2.y *= heightRatio;
  coloredWall3.x *= widthRatio;
  coloredWall3.y *= heightRatio;
  
  magnifyingGlass.x *= widthRatio;
  magnifyingGlass.y *= heightRatio;
  magnifyingGlass2.x *= widthRatio;
  magnifyingGlass2.y *= heightRatio;
  magnifyingGlass3.x *= widthRatio;
  magnifyingGlass3.y *= heightRatio;
  
  waterTube.x *= widthRatio;
  waterTube.y *= heightRatio;

  waterTube2.x *= widthRatio;
  waterTube2.y *= heightRatio;

  waterTube3.x *= widthRatio;
  waterTube3.y *= heightRatio;
  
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
const lightSource3 = new LightSource(90, canvas.height / 4);
const prism = new Prism(850, canvas.height / 2);
const prism2 = new Prism(150, canvas.height / 3);
const prism3 = new Prism(250, canvas.height / 4);
const wall = new Wall(canvas.width - 20, canvas.height / 2, 20, 200, 0);
const wall2 = new Wall(canvas.width - 50, canvas.height / 3, 20, 200, 0);
const wall3 = new Wall(canvas.width - 80, canvas.height / 4, 20, 200, 0);
const mirrorDome = new MirrorDome(canvas.width / 2, canvas.height - 100);
const mirrorDome2 = new MirrorDome(canvas.width / 2, canvas.height - 200);
const mirrorDome3 = new MirrorDome(canvas.width / 2, canvas.height - 300);
const rectangularMirror = new RectangularMirror(canvas.width - 500, canvas.height / 2+40);
const rectangularMirror2 = new RectangularMirror(canvas.width - 100, canvas.height / 3+40);
const rectangularMirror3 = new RectangularMirror(canvas.width - 300, canvas.height / 4+40);
const segmentedWall = new SegmentedWall(canvas.width - 90, canvas.height / 2 + 150); 
const segmentedWall2 = new SegmentedWall(canvas.width - 90, canvas.height / 3);
const segmentedWall3 = new SegmentedWall(canvas.width - 90, canvas.height / 4); 
const triangularMirror = new TriangularMirror(canvas.width - 200, canvas.height / 2 - 150);
const triangularMirror2 = new TriangularMirror(canvas.width - 200, canvas.height / 3 - 100);
const triangularMirror3 = new TriangularMirror(canvas.width - 200, canvas.height / 4 - 150);
const coloredWall = new ColoredWall(canvas.width - 150, canvas.height / 2 - 170);
const coloredWall2 = new ColoredWall(canvas.width - 150, canvas.height / 3 - 50);
const coloredWall3 = new ColoredWall(canvas.width - 150, canvas.height / 4 - 170);
const magnifyingGlass = new MagnifyingGlass(canvas.width - 550, canvas.height / 3 - 50);
const magnifyingGlass2 = new MagnifyingGlass(canvas.width - 450, canvas.height / 3 - 50);
const magnifyingGlass3 = new MagnifyingGlass(canvas.width - 350, canvas.height / 4 - 50);
const waterTube = new WaterTube(400, canvas.height / 2);
const waterTube2 = new WaterTube(600, canvas.height / 2);
const waterTube3 = new WaterTube(800, canvas.height / 2);
let particles = [];

// Helper function to check if a point is near a light source
function isNearLight(point, lightSource) {
  const dx = point.x - lightSource.x;
  const dy = point.y - lightSource.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  return distance < lightSource.radius * 2;
}

// Create a mapping of keys to elements
const elements = {
  light: lightSource,
  light2: lightSource2,
  light3: lightSource3,
  prism: prism,
  prism2: prism2,
  prism3: prism3,
  wall: wall,
  wall2: wall2,
  wall3: wall3,
  mirrorDome: mirrorDome,
  mirrorDome2: mirrorDome2,
  mirrorDome3: mirrorDome3,
  rectMirror: rectangularMirror,
  rectMirror2: rectangularMirror2,
  rectMirror3: rectangularMirror3,
  rectangularMirror: rectangularMirror,
  rectangularMirror2: rectangularMirror2,
  rectangularMirror3: rectangularMirror3,
  segmentedWall: segmentedWall,
  segmentedWall2: segmentedWall2,
  segmentedWall3: segmentedWall3,
  triangularMirror: triangularMirror,
  triangularMirror2: triangularMirror2,
  triangularMirror3: triangularMirror3,
  coloredWall: coloredWall,
  coloredWall2: coloredWall2,
  coloredWall3: coloredWall3,
  magnifyingGlass: magnifyingGlass,
  magnifyingGlass2: magnifyingGlass2,
  magnifyingGlass3: magnifyingGlass3,
  waterTube: waterTube,
  waterTube2: waterTube2,
  waterTube3: waterTube3
};

// Initialize dragging variables
let isDraggingPrism = false;
let isDraggingPrism2 = false;
let isDraggingPrism3 = false;
let isDraggingLight = false;
let isDraggingLight2 = false;
let isDraggingLight3 = false;
let isDraggingWall = false;
let isDraggingWall2 = false;
let isDraggingWall3 = false;
let isDraggingMirror = false;
let isDraggingMirror2 = false;
let isDraggingMirror3 = false;
let isDraggingRectMirror = false;
let isDraggingRectMirror2 = false;
let isDraggingRectMirror3 = false;
let isDraggingSegmentedWall = false;
let isDraggingSegmentedWall2 = false;
let isDraggingSegmentedWall3 = false;
let isDraggingTriangularMirror = false;
let isDraggingTriangularMirror2 = false;
let isDraggingTriangularMirror3 = false;
let isDraggingColoredWall = false;
let isDraggingColoredWall2 = false;
let isDraggingColoredWall3 = false;
let isDraggingMagnifyingGlass = false;
let isDraggingMagnifyingGlass2 = false;
let isDraggingMagnifyingGlass3 = false;
let isDraggingWaterTube = false;
let isDraggingWaterTube2 = false;
let isDraggingWaterTube3 = false;
let dragOffset = { x: 0, y: 0 };
let activeControls = null;
let selectedElement = null;

let isDragging = false;
let mouseDownTime = 0;
const CLICK_THRESHOLD = 200; // ms to distinguish click from drag

// Initialize visibility state for all elements including duplicates
const elementVisibility = {
  lightSource: true,
  lightSource2: false,
  lightSource3: false,
  prism: true,
  prism2: false,
  prism3: false,
  wall: true,
  wall2: false,
  wall3: false,
  segmentedWall: true,
  segmentedWall2: false,
  segmentedWall3: false,
  rectMirror: true,
  rectMirror2: false,
  rectMirror3: false,
  mirrorDome: true,
  mirrorDome2: false,
  mirrorDome3: false,
  triangularMirror: true,
  triangularMirror2: false,
  triangularMirror3: false,
  coloredWall: true,
  coloredWall2: false,
  coloredWall3: false,
  magnifyingGlass: true,
  magnifyingGlass2: false,
  magnifyingGlass3: false,
  waterTube: false,
  waterTube2: false,
  waterTube3: false
};

// Initialize controls panels with null checks
const elementControls = {
  light: document.querySelector('#lightControls'),
  light2: document.querySelector('#light2Controls'),
  light3: document.querySelector('#light3Controls'),
  prism: document.querySelector('#prismControls'),
  prism2: document.querySelector('#prism2Controls'),
  prism3: document.querySelector('#prism3Controls'),
  wall: document.querySelector('#wallControls'),
  wall2: document.querySelector('#wall2Controls'),
  wall3: document.querySelector('#wall3Controls'),
  mirrorDome: document.querySelector('#mirrorDomeControls'),
  mirrorDome2: document.querySelector('#mirrorDome2Controls'),
  mirrorDome3: document.querySelector('#mirrorDome3Controls'),
  rectMirror: document.querySelector('#rectMirrorControls'),
  rectMirror2: document.querySelector('#rectMirror2Controls'),
  rectMirror3: document.querySelector('#rectMirror3Controls'),
  segmentedWall: document.querySelector('#segmentedWallControls'),
  segmentedWall2: document.querySelector('#segmentedWall2Controls'),
  segmentedWall3: document.querySelector('#segmentedWall3Controls'),
  triangularMirror: document.querySelector('#triangularMirrorControls'),
  triangularMirror2: document.querySelector('#triangularMirror2Controls'),
  triangularMirror3: document.querySelector('#triangularMirror3Controls'),
  coloredWall: document.querySelector('#coloredWallControls'),
  coloredWall2: document.querySelector('#coloredWall2Controls'),
  coloredWall3: document.querySelector('#coloredWall3Controls'),
  magnifyingGlass: document.querySelector('#magnifyingGlassControls'),
  magnifyingGlass2: document.querySelector('#magnifyingGlass2Controls'),
  magnifyingGlass3: document.querySelector('#magnifyingGlass3Controls'),
  waterTube: document.querySelector('#waterTubeControls'),
  waterTube2: document.querySelector('#waterTube2Controls'),
  waterTube3: document.querySelector('#waterTube3Controls')
};

// Initialize sliders
const speedSlider = document.querySelector('#lightControls .speed-slider') || { value: 90 };

// Add cloning logic with null checks
Object.entries(elementControls).forEach(([key, control]) => {
  if (key.endsWith('2') && control && control.parentElement) {
    const clonedControl = control.cloneNode(true);
    clonedControl.id = control.id.replace('Controls', '2Controls');
    const elementControlsContainer = document.querySelector('#elementControls');
    if (elementControlsContainer) {
      elementControlsContainer.appendChild(clonedControl);
    }
  }
});

// Update the controls initialization section
function initializeControls() {
  // Add control event listeners
  Object.entries(elementControls).forEach(([key, control]) => {
    if (!control) return; // Skip if control doesn't exist

    // Light source controls
    if (key.startsWith('light')) {
      const element = elements[key];
      const directionSlider = control.querySelector('.direction-slider');
      const intensitySlider = control.querySelector('.intensity-slider');
      const speedSlider = control.querySelector('.speed-slider');
      
      if (directionSlider) {
        directionSlider.addEventListener('input', (e) => {
          element.angle = parseInt(e.target.value);
          const directionLabel = control.querySelector('.direction-value');
          if (directionLabel) directionLabel.textContent = e.target.value + '°';
        });
      }
      
      if (intensitySlider) {
        intensitySlider.addEventListener('input', (e) => {
          const intensityLabel = control.querySelector('.intensity-value');
          if (intensityLabel) intensityLabel.textContent = e.target.value;
        });
      }
      
      if (speedSlider) {
        speedSlider.addEventListener('input', (e) => {
          const speedLabel = control.querySelector('.speed-value');
          if (speedLabel) speedLabel.textContent = e.target.value;
        });
      }
      // Add height slider event listener
      const heightSlider = control.querySelector('.height-slider');
      if (heightSlider) {
        heightSlider.addEventListener('input', (e) => {
          const heightLabel = control.querySelector('.height-value');
          if (heightLabel) {
            heightLabel.textContent = e.target.value;
          }
        });
      }
    }
    
    // Rotation controls for various elements
    if (key.match(/(prism|wall|mirrorDome|rectMirror|rectangularMirror|waterTube)/)) {
      const rotationSlider = control.querySelector('.rotation-slider');
      if (rotationSlider) {
        rotationSlider.addEventListener('input', (e) => {
          const element = elements[key];
          element.angle = parseInt(e.target.value);
          const label = control.querySelector('label .value');
          if (label) label.textContent = e.target.value;
        });
      }
    }
    
    // Color picker for colored walls
    if (key.startsWith('coloredWall')) {
      const element = elements[key];
      const colorPicker = control.querySelector('.color-picker');
      if (colorPicker) {
        colorPicker.addEventListener('input', (e) => {
          element.color = e.target.value;
          element.wavelength = element.getWavelengthFromColor(e.target.value);
        });
      }
    }
    
    // Size slider for magnifying glass
    if (key.startsWith('magnifyingGlass')) {
      const element = elements[key];
      const sizeSlider = control.querySelector('.size-slider');
      const xOffsetSlider = control.querySelector('.x-offset-slider');
      const yOffsetSlider = control.querySelector('.y-offset-slider');
      
      if (sizeSlider) {
        sizeSlider.addEventListener('input', (e) => {
          element.radius = parseInt(e.target.value);
          const sizeLabel = control.querySelector('label .value');
          if (sizeLabel) sizeLabel.textContent = e.target.value;
        });
      }
      
      if (xOffsetSlider) {
        xOffsetSlider.addEventListener('input', (e) => {
          element.offsetX = parseInt(e.target.value);
          const xOffsetLabel = control.querySelector('.x-offset-value');
          if (xOffsetLabel) xOffsetLabel.textContent = e.target.value;
        });
      }
      
      if (yOffsetSlider) {
        yOffsetSlider.addEventListener('input', (e) => {
          element.offsetY = parseInt(e.target.value);
          const yOffsetLabel = control.querySelector('.y-offset-value');
          if (yOffsetLabel) yOffsetLabel.textContent = e.target.value;
        });
      }
    }
  });

  // For prisms
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.startsWith('prism')) {
      const element = elements[key];
      const sizeSlider = control.querySelector('.size-slider');
      if (sizeSlider) {
        sizeSlider.addEventListener('input', (e) => {
          element.size = parseInt(e.target.value);
          const sizeLabel = control.querySelector('.size-value');
          if (sizeLabel) sizeLabel.textContent = e.target.value;
        });
      }
    }
  });

  // For walls
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.match(/^wall[123]?$/)) {
      const element = elements[key];
      const widthSlider = control.querySelector('.width-slider');
      const heightSlider = control.querySelector('.height-slider');
      
      if (widthSlider) {
        widthSlider.addEventListener('input', (e) => {
          element.width = parseInt(e.target.value);
          const widthLabel = control.querySelector('.size-value');
          if (widthLabel) widthLabel.textContent = e.target.value;
        });
      }
      
      if (heightSlider) {
        heightSlider.addEventListener('input', (e) => {
          element.height = parseInt(e.target.value);
          const heightLabel = control.querySelector('.height-value');
          if (heightLabel) heightLabel.textContent = e.target.value;
        });
      }
    }
  });

  // For mirror domes
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.startsWith('mirrorDome')) {
      const element = elements[key];
      const sizeSlider = control.querySelector('.size-slider');
      if (sizeSlider) {
        sizeSlider.addEventListener('input', (e) => {
          element.radius = parseInt(e.target.value);
          const sizeLabel = control.querySelector('.size-value');
          if (sizeLabel) sizeLabel.textContent = e.target.value;
        });
      }
    }
  });

  // For rectangular mirrors
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.startsWith('rectMirror')) {
      const element = elements[key];
      const widthSlider = control.querySelector('.width-slider');
      const heightSlider = control.querySelector('.height-slider');
      
      if (widthSlider) {
        widthSlider.addEventListener('input', (e) => {
          element.width = parseInt(e.target.value);
          const widthLabel = control.querySelector('.size-value');
          if (widthLabel) widthLabel.textContent = e.target.value;
        });
      }
      
      if (heightSlider) {
        heightSlider.addEventListener('input', (e) => {
          element.height = parseInt(e.target.value);
          const heightLabel = control.querySelector('.height-value');
          if (heightLabel) heightLabel.textContent = e.target.value;
        });
      }
    }
  });

  // For segmented walls
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.startsWith('segmentedWall')) {
      const element = elements[key];
      const widthSlider = control.querySelector('.width-slider');
      const heightSlider = control.querySelector('.height-slider');
      const spacingSlider = control.querySelector('.spacing-slider');
      
      if (widthSlider) {
        widthSlider.addEventListener('input', (e) => {
          element.segmentWidth = parseInt(e.target.value);
          const widthLabel = control.querySelector('.size-value');
          if (widthLabel) widthLabel.textContent = e.target.value;
        });
      }
      
      if (heightSlider) {
        heightSlider.addEventListener('input', (e) => {
          element.segmentHeight = parseInt(e.target.value);
          const heightLabel = control.querySelector('.height-value');
          if (heightLabel) heightLabel.textContent = e.target.value;
        });
      }
      
      if (spacingSlider) {
        spacingSlider.addEventListener('input', (e) => {
          element.spacing = parseInt(e.target.value);
          const spacingLabel = control.querySelector('.spacing-value');
          if (spacingLabel) spacingLabel.textContent = e.target.value;
        });
      }
    }
  });

  // For triangular mirrors
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.startsWith('triangularMirror')) {
      const element = elements[key];
      const sizeSlider = control.querySelector('.size-slider');
      if (sizeSlider) {
        sizeSlider.addEventListener('input', (e) => {
          element.size = parseInt(e.target.value);
          const sizeLabel = control.querySelector('.size-value');
          if (sizeLabel) sizeLabel.textContent = e.target.value;
        });
      }
    }
  });

  // For colored walls
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.startsWith('coloredWall')) {
      const element = elements[key];
      const widthSlider = control.querySelector('.width-slider');
      const heightSlider = control.querySelector('.height-slider');
      
      if (widthSlider) {
        widthSlider.addEventListener('input', (e) => {
          element.width = parseInt(e.target.value);
          const widthLabel = control.querySelector('.size-value');
          if (widthLabel) widthLabel.textContent = e.target.value;
        });
      }
      
      if (heightSlider) {
        heightSlider.addEventListener('input', (e) => {
          element.height = parseInt(e.target.value);
          const heightLabel = control.querySelector('.height-value');
          if (heightLabel) heightLabel.textContent = e.target.value;
        });
      }
    }
  });

  // For water tubes
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.startsWith('waterTube')) {
      const element = elements[key];
      const rotationSlider = control.querySelector('.rotation-slider');
      const widthSlider = control.querySelector('.width-slider');
      const heightSlider = control.querySelector('.height-slider');
      const densitySlider = control.querySelector('.density-slider');

      if (rotationSlider) {
        rotationSlider.addEventListener('input', (e) => {
          element.angle = parseInt(e.target.value);
          const label = control.querySelector('label .value');
          if (label) label.textContent = e.target.value;
        });
      }

      if (widthSlider) {
        widthSlider.addEventListener('input', (e) => {
          element.width = parseInt(e.target.value);
          const widthLabel = control.querySelector('.width-value');
          if (widthLabel) widthLabel.textContent = e.target.value;
        });
      }

      if (heightSlider) {
        heightSlider.addEventListener('input', (e) => {
          element.height = parseInt(e.target.value);
          const heightLabel = control.querySelector('.height-value');
          if (heightLabel) heightLabel.textContent = e.target.value;
        });
      }

      if (densitySlider) {
        densitySlider.addEventListener('input', (e) => {
          element.density = parseFloat(e.target.value);
          const densityLabel = control.querySelector('.density-value');
          if (densityLabel) densityLabel.textContent = e.target.value;
        });
      }
    }
  });
}

// Call initialization after DOM content is loaded
document.addEventListener('DOMContentLoaded', initializeControls);

// ...existing code...
// [Rest of your script.js remains unchanged]
// ...existing code...