// Update only the relevant parts of the script.js file - find the SpinningCircle class and add:

export class SpinningCircle {
  constructor(x, y, radius = 80) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0;
    this.isSpinning = true;
    this.spinSpeed = 1;
    this.previousAngle = 0; 
    this.syncRotation = false; 
  }

  // Update the draw method:
  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    
    // Draw main circle
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw sockets at corners
    const socketRadius = 10;
    const positions = [
      { x: -this.radius/2, y: -this.radius/2 },
      { x: this.radius/2, y: -this.radius/2 },
      { x: this.radius/2, y: this.radius/2 },
      { x: -this.radius/2, y: this.radius/2 }
    ];

    positions.forEach(pos => {
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, socketRadius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.stroke();
    });

    ctx.restore();

    if (this.isSpinning) {
      const previousAngle = this.angle;
      this.angle += this.spinSpeed * 0.01;
      const angleDelta = this.angle - previousAngle;
      
      // If sync rotation is enabled, rotate attached elements
      if (this.syncRotation) {
        const attachedElements = [prism, prism2, prism3, wall, wall2, wall3, 
                                mirrorDome, mirrorDome2, mirrorDome3,
                                rectangularMirror, rectangularMirror2, rectangularMirror3,
                                segmentedWall, segmentedWall2, segmentedWall3,
                                triangularMirror, triangularMirror2, triangularMirror3,
                                coloredWall, coloredWall2, coloredWall3,
                                magnifyingGlass, magnifyingGlass2, magnifyingGlass3,
                                waterTube, waterTube2, waterTube3,
                                lightSource, lightSource2, lightSource3];
        
        attachedElements.forEach(element => {
          if (element && element.attachedTo && element.attachedTo.spinningCircle === this) {
            if (typeof element.angle === 'number') {
              element.angle += (angleDelta * 180 / Math.PI);
            }
          }
        });
      }
    }
  }

  // ... rest of the SpinningCircle class remains the same ...
}

// Add to the initializeControls function where it handles spinning circle controls:

function initializeControls() {
  // ... existing initialization code ...

  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.startsWith('spinningCircle')) {
      const element = key === 'spinningCircle' ? spinningCircle : 
                     key === 'spinningCircle2' ? spinningCircle2 : spinningCircle3;
      const spinToggle = control.querySelector('.spin-toggle');
      const speedSlider = control.querySelector('.speed-slider');
      const syncRotationToggle = control.querySelector('.sync-rotation-toggle'); 
      
      if (spinToggle) {
        spinToggle.checked = element.isSpinning;
        spinToggle.addEventListener('change', (e) => {
          element.isSpinning = e.target.checked;
        });
      }

      if (speedSlider) {
        speedSlider.addEventListener('input', (e) => {
          element.spinSpeed = parseFloat(e.target.value);
          const speedLabel = control.querySelector('label .value');
          if (speedLabel) speedLabel.textContent = e.target.value;
        });
      }

      if (syncRotationToggle) {
        syncRotationToggle.checked = element.syncRotation;
        syncRotationToggle.addEventListener('change', (e) => {
          element.syncRotation = e.target.checked;
        });
      }
    }
  });

  // ... rest of initialization code ...
}