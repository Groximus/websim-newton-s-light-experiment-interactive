// Update function with null checks
function update(currentTime) {
  Matter.Engine.update(engine);
  
  // Update attached elements
  updateAttachedElement(prism);
  updateAttachedElement(prism2);
  updateAttachedElement(prism3);
  updateAttachedElement(wall);
  updateAttachedElement(wall2);
  updateAttachedElement(wall3);
  updateAttachedElement(mirrorDome);
  updateAttachedElement(mirrorDome2);
  updateAttachedElement(mirrorDome3);
  updateAttachedElement(rectangularMirror);
  updateAttachedElement(rectangularMirror2);
  updateAttachedElement(rectangularMirror3);
  updateAttachedElement(triangularMirror);
  updateAttachedElement(triangularMirror2);
  updateAttachedElement(triangularMirror3);
  updateAttachedElement(magnifyingGlass);
  updateAttachedElement(magnifyingGlass2);
  updateAttachedElement(magnifyingGlass3);
  updateAttachedElement(lightSource);
  updateAttachedElement(lightSource2);
  updateAttachedElement(lightSource3);
  updateAttachedElement(segmentedWall);
  updateAttachedElement(segmentedWall2);
  updateAttachedElement(segmentedWall3);
  updateAttachedElement(coloredWall);
  updateAttachedElement(coloredWall2);
  updateAttachedElement(coloredWall3);
  updateAttachedElement(waterTube);
  updateAttachedElement(waterTube2);
  updateAttachedElement(waterTube3);

  // Clear main canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Get trail toggle element with null check
  const trailToggle = document.getElementById('trailToggle') || { checked: true };
  
  // Fade trails
  function fadeTrails() {
    if (!trailToggle.checked) {
      trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
      return;
    }
    trailCtx.fillStyle = 'rgba(0, 0, 0, 0.05)';
    trailCtx.fillRect(0, 0, trailCanvas.width, trailCanvas.height);
  }
  fadeTrails();
  
  // Draw trails canvas onto main canvas
  ctx.drawImage(trailCanvas, 0, 0);

  // Find relevant control elements
  const angleSlider = document.querySelector('#prismControls .rotation-slider');
  const angle2Slider = document.querySelector('#prism2Controls .rotation-slider');
  const angle3Slider = document.querySelector('#prism3Controls .rotation-slider');
  const wallAngleSlider = document.querySelector('#wallControls .rotation-slider');
  const wall2AngleSlider = document.querySelector('#wall2Controls .rotation-slider');
  const wall3AngleSlider = document.querySelector('#wall3Controls .rotation-slider');
  const mirrorAngleSlider = document.querySelector('#mirrorDomeControls .rotation-slider');
  const mirror2AngleSlider = document.querySelector('#mirrorDome2Controls .rotation-slider');
  const mirror3AngleSlider = document.querySelector('#mirrorDome3Controls .rotation-slider');
  const rectMirrorAngleSlider = document.querySelector('#rectMirrorControls .rotation-slider');
  const rectMirror2AngleSlider = document.querySelector('#rectMirror2Controls .rotation-slider');
  const rectMirror3AngleSlider = document.querySelector('#rectMirror3Controls .rotation-slider');
  const segmentedWallAngleSlider = document.querySelector('#segmentedWallControls .rotation-slider');
  const segmentedWall2AngleSlider = document.querySelector('#segmentedWall2Controls .rotation-slider');
  const segmentedWall3AngleSlider = document.querySelector('#segmentedWall3Controls .rotation-slider');
  const triangularMirrorAngleSlider = document.querySelector('#triangularMirrorControls .rotation-slider');
  const triangularMirror2AngleSlider = document.querySelector('#triangularMirror2Controls .rotation-slider');
  const triangularMirror3AngleSlider = document.querySelector('#triangularMirror3Controls .rotation-slider');
  const coloredWallAngleSlider = document.querySelector('#coloredWallControls .rotation-slider');
  const coloredWall2AngleSlider = document.querySelector('#coloredWall2Controls .rotation-slider');
  const coloredWall3AngleSlider = document.querySelector('#coloredWall3Controls .rotation-slider');
  const magnifyingGlassAngleSlider = document.querySelector('#magnifyingGlassControls .size-slider');
  const magnifyingGlassAngleSlider2 = document.querySelector('#magnifyingGlass2Controls .size-slider');
  const magnifyingGlassAngleSlider3 = document.querySelector('#magnifyingGlass3Controls .size-slider');
  
  // Draw first set of objects based on visibility with null checks for sliders
  if (elementVisibility.lightSource) {
    lightSource.draw(ctx);
  }
  
  if (elementVisibility.lightSource2) {
    lightSource2.draw(ctx);
  }
  
  if (elementVisibility.lightSource3) {
    lightSource3.draw(ctx);
  }
  
  if (elementVisibility.prism) {
    prism.angle = angleSlider ? angleSlider.value * Math.PI / 180 : Math.PI / 4;
    prism.draw(ctx);
  }
  
  if (elementVisibility.prism2) {
    prism2.angle = angle2Slider ? angle2Slider.value * Math.PI / 180 : Math.PI / 4;
    prism2.draw(ctx);
  }
  
  if (elementVisibility.prism3) {
    prism3.angle = angle3Slider ? angle3Slider.value * Math.PI / 180 : Math.PI / 4;
    prism3.draw(ctx);
  }
  
  if (elementVisibility.wall) {
    wall.angle = wallAngleSlider ? wallAngleSlider.value : 0;
    wall.draw(ctx);
  }
  
  if (elementVisibility.wall2) {
    wall2.angle = wall2AngleSlider ? wall2AngleSlider.value : 0;
    wall2.draw(ctx);
  }
  
  if (elementVisibility.wall3) {
    wall3.angle = wall3AngleSlider ? wall3AngleSlider.value : 0;
    wall3.draw(ctx);
  }
  
  if (elementVisibility.mirrorDome) {
    mirrorDome.angle = mirrorAngleSlider ? mirrorAngleSlider.value : 0;
    mirrorDome.draw(ctx);
  }
  
  if (elementVisibility.mirrorDome2) {
    mirrorDome2.angle = mirror2AngleSlider ? mirror2AngleSlider.value : 0;
    mirrorDome2.draw(ctx);
  }
  
  if (elementVisibility.mirrorDome3) {
    mirrorDome3.angle = mirror3AngleSlider ? mirror3AngleSlider.value : 0;
    mirrorDome3.draw(ctx);
  }
  
  if (elementVisibility.rectangularMirror) {
    rectangularMirror.angle = rectMirrorAngleSlider ? rectMirrorAngleSlider.value : 15;
    rectangularMirror.draw(ctx);
  }
  
  if (elementVisibility.rectangularMirror2) {
    rectangularMirror2.angle = rectMirror2AngleSlider ? rectMirror2AngleSlider.value : 15;
    rectangularMirror2.draw(ctx);
  }
  
  if (elementVisibility.rectangularMirror3) {
    rectangularMirror3.angle = rectMirror3AngleSlider ? rectMirror3AngleSlider.value : 15;
    rectangularMirror3.draw(ctx);
  }
  
  if (elementVisibility.segmentedWall) {
    segmentedWall.angle = segmentedWallAngleSlider ? segmentedWallAngleSlider.value : 0;
    segmentedWall.draw(ctx);
  }
  
  if (elementVisibility.segmentedWall2) {
    segmentedWall2.angle = segmentedWall2AngleSlider ? segmentedWall2AngleSlider.value : 0;
    segmentedWall2.draw(ctx);
  }
  
  if (elementVisibility.segmentedWall3) {
    segmentedWall3.angle = segmentedWall3AngleSlider ? segmentedWall3AngleSlider.value : 0;
    segmentedWall3.draw(ctx);
  }
  
  if (elementVisibility.triangularMirror) {
    triangularMirror.angle = triangularMirrorAngleSlider ? triangularMirrorAngleSlider.value : 15;
    triangularMirror.draw(ctx);
  }
  
  if (elementVisibility.triangularMirror2) {
    triangularMirror2.angle = triangularMirror2AngleSlider ? triangularMirror2AngleSlider.value : 15;
    triangularMirror2.draw(ctx);
  }
  
  if (elementVisibility.triangularMirror3) {
    triangularMirror3.angle = triangularMirror3AngleSlider ? triangularMirror3AngleSlider.value : 15;
    triangularMirror3.draw(ctx);
  }
  
  if (elementVisibility.coloredWall) {
    coloredWall.angle = coloredWallAngleSlider ? coloredWallAngleSlider.value : 90;
    coloredWall.draw(ctx);
  }
  
  if (elementVisibility.coloredWall2) {
    coloredWall2.angle = coloredWall2AngleSlider ? coloredWall2AngleSlider.value : 90;
    coloredWall2.draw(ctx);
  }
  
  if (elementVisibility.coloredWall3) {
    coloredWall3.angle = coloredWall3AngleSlider ? coloredWall3AngleSlider.value : 90;
    coloredWall3.draw(ctx);
  }
  
  if (elementVisibility.magnifyingGlass) {
    magnifyingGlass.radius = magnifyingGlassAngleSlider ? parseInt(magnifyingGlassAngleSlider.value) : 50;
    magnifyingGlass.draw(ctx);
  }
  
  if (elementVisibility.magnifyingGlass2) {
    magnifyingGlass2.radius = magnifyingGlassAngleSlider2 ? parseInt(magnifyingGlassAngleSlider2.value) : 50;
    magnifyingGlass2.draw(ctx);
  }
  
  if (elementVisibility.magnifyingGlass3) {
    magnifyingGlass3.radius = magnifyingGlassAngleSlider3 ? parseInt(magnifyingGlassAngleSlider3.value) : 50;
    magnifyingGlass3.draw(ctx);
  }
  
  if (elementVisibility.waterTube) {
    waterTube.draw(ctx);
  }
  
  if (elementVisibility.waterTube2) {
    waterTube2.draw(ctx);
  }
  
  if (elementVisibility.waterTube3) {
    waterTube3.draw(ctx);
  }
  
  if (elementVisibility.spinningCircle) {
    spinningCircle.draw(ctx);
  }
  
  if (elementVisibility.spinningCircle2) {
    spinningCircle2.draw(ctx);
  }
  
  if (elementVisibility.spinningCircle3) {
    spinningCircle3.draw(ctx);
  }
  
  if (elementVisibility.bluePortal) {
    bluePortal.draw(ctx);
  }
  
  if (elementVisibility.orangePortal) {
    orangePortal.draw(ctx);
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
      particle.touchedOtherElement = true;
      const clonedParticles = particle.refract(prism.angle);
      if (clonedParticles) {
        newParticles.push(...clonedParticles);
        return false;
      }
    }
    
    if (elementVisibility.prism2 && prism2.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const clonedParticles = particle.refract(prism2.angle);
      if (clonedParticles) {
        newParticles.push(...clonedParticles);
        return false;
      }
    }
    
    if (elementVisibility.prism3 && prism3.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const clonedParticles = particle.refract(prism3.angle);
      if (clonedParticles) {
        newParticles.push(...clonedParticles);
        return false;
      }
    }
    
    if (elementVisibility.mirrorDome && mirrorDome.checkCollision(particle)) {
      particle.touchedOtherElement = true;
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
        
        return false;
      }
    }
    
    if (elementVisibility.mirrorDome2 && mirrorDome2.checkCollision(particle)) {
      particle.touchedOtherElement = true;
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
        
        return false;
      }
    }
    
    if (elementVisibility.mirrorDome3 && mirrorDome3.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const result = mirrorDome3.reflect(particle);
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
        
        return false;
      }
    }
    
    if (elementVisibility.rectangularMirror && rectangularMirror.checkCollision(particle)) {
      particle.touchedOtherElement = true;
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
        
        return false;
      }
    }
    
    if (elementVisibility.rectangularMirror2 && rectangularMirror2.checkCollision(particle)) {
      particle.touchedOtherElement = true;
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
        
        return false;
      }
    }
    
    if (elementVisibility.rectangularMirror3 && rectangularMirror3.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const result = rectangularMirror3.reflect(particle);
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
        
        return false;
      }
    }
    
    if (elementVisibility.triangularMirror && triangularMirror.checkCollision(particle)) {
      particle.touchedOtherElement = true;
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
        
        return false;
      }
    }
    
    if (elementVisibility.triangularMirror2 && triangularMirror2.checkCollision(particle)) {
      particle.touchedOtherElement = true;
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
        
        return false;
      }
    }
    
    if (elementVisibility.triangularMirror3 && triangularMirror3.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const result = triangularMirror3.reflect(particle);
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
        
        return false;
      }
    }
    
    if (elementVisibility.wall && wall.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      particle.velocity.x = 0;
      particle.velocity.y = 0;
      particle.speed = 0;

      if (!particle.isFading) {
        particle.isFading = true;
        particle.fadeStartTime = performance.now();
      }
    }
    
    if (elementVisibility.wall2 && wall2.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      particle.velocity.x = 0;
      particle.velocity.y = 0;
      particle.speed = 0;

      if (!particle.isFading) {
        particle.isFading = true;
        particle.fadeStartTime = performance.now();
      }
    }
    
    if (elementVisibility.wall3 && wall3.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      particle.velocity.x = 0;
      particle.velocity.y = 0;
      particle.speed = 0;

      if (!particle.isFading) {
        particle.isFading = true;
        particle.fadeStartTime = performance.now();
      }
    }
    
    if (elementVisibility.segmentedWall && segmentedWall.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      particle.velocity.x = 0;
      particle.velocity.y = 0;
      particle.speed = 0;

      if (!particle.isFading) {
        particle.isFading = true;
        particle.fadeStartTime = performance.now();
      }
    }
    
    if (elementVisibility.segmentedWall2 && segmentedWall2.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      particle.velocity.x = 0;
      particle.velocity.y = 0;
      particle.speed = 0;

      if (!particle.isFading) {
        particle.isFading = true;
        particle.fadeStartTime = performance.now();
      }
    }
    
    if (elementVisibility.segmentedWall3 && segmentedWall3.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      particle.velocity.x = 0;
      particle.velocity.y = 0;
      particle.speed = 0;

      if (!particle.isFading) {
        particle.isFading = true;
        particle.fadeStartTime = performance.now();
      }
    }
    
    if (elementVisibility.coloredWall && coloredWall.checkCollision(particle)) {
      particle.touchedOtherElement = true;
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
      particle.touchedOtherElement = true;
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
    
    if (elementVisibility.coloredWall3 && coloredWall3.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const interaction = coloredWall3.handleParticleCollision(particle);
      if (interaction === 'absorb') {
        particle.velocity.x = 0;
        particle.velocity.y = 0;
        particle.speed = 0;
        if (!particle.isFading) {
          particle.isFading = true;
          particle.fadeStartTime = performance.now();
        }
      } else { // reflect
        const normalAngle = coloredWall3.angle * Math.PI / 180;
        const normalX = Math.cos(normalAngle);
        const normalY = Math.sin(normalAngle);
        const dot = particle.velocity.x * normalX + particle.velocity.y * normalY;
        particle.velocity.x = particle.velocity.x - 2 * dot * normalX;
        particle.velocity.y = particle.velocity.y - 2 * dot * normalY;
      }
    }
    
    if (elementVisibility.magnifyingGlass && magnifyingGlass.checkCollision(particle)) {
      particle.touchedOtherElement = true;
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
      particle.touchedOtherElement = true;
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
    
    if (elementVisibility.magnifyingGlass3 && magnifyingGlass3.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const result = magnifyingGlass3.handleParticle(particle);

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

    if (elementVisibility.bluePortal && bluePortal.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      if (elementVisibility.orangePortal) {
        // Teleport particle to orange portal
        particle.x = orangePortal.x;
        particle.y = orangePortal.y;
        // Add slight offset to prevent immediate re-collision  
        particle.x += particle.velocity.x;
        particle.y += particle.velocity.y;
      } else {
        // If orange portal is not present, remove the particle
        return false; 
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
  
  // Update particles with water tube effects
  if (elementVisibility.waterTube) {
    waterTube.updateParticles(particles, currentTime);
  }
  if (elementVisibility.waterTube2) {
    waterTube2.updateParticles(particles, currentTime);
  }
  if (elementVisibility.waterTube3) {
    waterTube3.updateParticles(particles, currentTime);
  }
  
  // Add the new colored particles
  particles.push(...newParticles);
  
  // Update particles for both light sources
  if (elementVisibility.lightSource && Math.random() < 0.95) {
    createParticles(lightSource, document.querySelector('#lightControls .intensity-slider'), document.querySelector('#lightControls .speed-slider'), document.querySelector('#lightControls .direction-slider'));
  }
  
  if (elementVisibility.lightSource2 && Math.random() < 0.95) {
    createParticles(lightSource2, document.querySelector('#light2Controls .intensity-slider'), document.querySelector('#light2Controls .speed-slider'), document.querySelector('#light2Controls .direction-slider'));
  }
  
  if (elementVisibility.lightSource3 && Math.random() < 0.95) {
    createParticles(lightSource3, document.querySelector('#light3Controls .intensity-slider'), document.querySelector('#light3Controls .speed-slider'), document.querySelector('#light3Controls .direction-slider'));
  }

  requestAnimationFrame(update);
}