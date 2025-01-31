// Update the update() function to handle the new size controls
function update() {
  Matter.Engine.update(engine);
  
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
  
  // Update sizes from sliders
  if (elementVisibility.prism) {
    const sizeSlider = document.querySelector('#prismControls .size-slider');
    if (sizeSlider) {
      prism.size = parseInt(sizeSlider.value);
    }
  }

  if (elementVisibility.wall) {
    const widthSlider = document.querySelector('#wallControls .width-slider');
    const heightSlider = document.querySelector('#wallControls .height-slider');
    if (widthSlider && heightSlider) {
      wall.width = parseInt(widthSlider.value);
      wall.height = parseInt(heightSlider.value);
    }
  }

  if (elementVisibility.mirrorDome) {
    const sizeSlider = document.querySelector('#mirrorDomeControls .size-slider');
    if (sizeSlider) {
      mirrorDome.radius = parseInt(sizeSlider.value);
    }
  }

  if (elementVisibility.rectMirror) {
    const widthSlider = document.querySelector('#rectMirrorControls .width-slider');
    const heightSlider = document.querySelector('#rectMirrorControls .height-slider');
    if (widthSlider && heightSlider) {
      rectangularMirror.width = parseInt(widthSlider.value);
      rectangularMirror.height = parseInt(heightSlider.value);
    }
  }

  if (elementVisibility.triangularMirror) {
    const sizeSlider = document.querySelector('#triangularMirrorControls .size-slider');
    if (sizeSlider) {
      triangularMirror.size = parseInt(sizeSlider.value);
    }
  }

  if (elementVisibility.coloredWall) {
    const widthSlider = document.querySelector('#coloredWallControls .width-slider');
    const heightSlider = document.querySelector('#coloredWallControls .height-slider');
    if (widthSlider && heightSlider) {
      coloredWall.width = parseInt(widthSlider.value);
      coloredWall.height = parseInt(heightSlider.value);
    }
  }

  if (elementVisibility.segmentedWall) {
    const widthSlider = document.querySelector('#segmentedWallControls .width-slider');
    const heightSlider = document.querySelector('#segmentedWallControls .height-slider');
    const spacingSlider = document.querySelector('#segmentedWallControls .spacing-slider');
    if (widthSlider && heightSlider && spacingSlider) {
      segmentedWall.segmentWidth = parseInt(widthSlider.value);
      segmentedWall.segmentHeight = parseInt(heightSlider.value);
      segmentedWall.spacing = parseInt(spacingSlider.value);
    }
  }

  if (elementVisibility.prism2) {
    const sizeSlider = document.querySelector('#prism2Controls .size-slider');
    if (sizeSlider) {
      prism2.size = parseInt(sizeSlider.value);
    }
  }

  if (elementVisibility.wall2) {
    const widthSlider = document.querySelector('#wall2Controls .width-slider');
    const heightSlider = document.querySelector('#wall2Controls .height-slider');
    if (widthSlider && heightSlider) {
      wall2.width = parseInt(widthSlider.value);
      wall2.height = parseInt(heightSlider.value);
    }
  }

  if (elementVisibility.mirrorDome2) {
    const sizeSlider = document.querySelector('#mirrorDome2Controls .size-slider');
    if (sizeSlider) {
      mirrorDome2.radius = parseInt(sizeSlider.value);
    }
  }

  if (elementVisibility.rectMirror2) {
    const widthSlider = document.querySelector('#rectMirror2Controls .width-slider');
    const heightSlider = document.querySelector('#rectMirror2Controls .height-slider');
    if (widthSlider && heightSlider) {
      rectangularMirror2.width = parseInt(widthSlider.value);
      rectangularMirror2.height = parseInt(heightSlider.value);
    }
  }

  if (elementVisibility.triangularMirror2) {
    const sizeSlider = document.querySelector('#triangularMirror2Controls .size-slider');
    if (sizeSlider) {
      triangularMirror2.size = parseInt(sizeSlider.value);
    }
  }

  if (elementVisibility.coloredWall2) {
    const widthSlider = document.querySelector('#coloredWall2Controls .width-slider');
    const heightSlider = document.querySelector('#coloredWall2Controls .height-slider');
    if (widthSlider && heightSlider) {
      coloredWall2.width = parseInt(widthSlider.value);
      coloredWall2.height = parseInt(heightSlider.value);
    }
  }

  if (elementVisibility.segmentedWall2) {
    const widthSlider = document.querySelector('#segmentedWall2Controls .width-slider');
    const heightSlider = document.querySelector('#segmentedWall2Controls .height-slider');
    const spacingSlider = document.querySelector('#segmentedWall2Controls .spacing-slider');
    if (widthSlider && heightSlider && spacingSlider) {
      segmentedWall2.segmentWidth = parseInt(widthSlider.value);
      segmentedWall2.segmentHeight = parseInt(heightSlider.value);
      segmentedWall2.spacing = parseInt(spacingSlider.value);
    }
  }

  if (elementVisibility.prism3) {
    const sizeSlider = document.querySelector('#prism3Controls .size-slider');
    if (sizeSlider) {
      prism3.size = parseInt(sizeSlider.value);
    }
  }

  if (elementVisibility.wall3) {
    const widthSlider = document.querySelector('#wall3Controls .width-slider');
    const heightSlider = document.querySelector('#wall3Controls .height-slider');
    if (widthSlider && heightSlider) {
      wall3.width = parseInt(widthSlider.value);
      wall3.height = parseInt(heightSlider.value);
    }
  }

  if (elementVisibility.mirrorDome3) {
    const sizeSlider = document.querySelector('#mirrorDome3Controls .size-slider');
    if (sizeSlider) {
      mirrorDome3.radius = parseInt(sizeSlider.value);
    }
  }

  if (elementVisibility.rectMirror3) {
    const widthSlider = document.querySelector('#rectMirror3Controls .width-slider');
    const heightSlider = document.querySelector('#rectMirror3Controls .height-slider');
    if (widthSlider && heightSlider) {
      rectangularMirror3.width = parseInt(widthSlider.value);
      rectangularMirror3.height = parseInt(heightSlider.value);
    }
  }

  if (elementVisibility.triangularMirror3) {
    const sizeSlider = document.querySelector('#triangularMirror3Controls .size-slider');
    if (sizeSlider) {
      triangularMirror3.size = parseInt(sizeSlider.value);
    }
  }

  if (elementVisibility.coloredWall3) {
    const widthSlider = document.querySelector('#coloredWall3Controls .width-slider');
    const heightSlider = document.querySelector('#coloredWall3Controls .height-slider');
    if (widthSlider && heightSlider) {
      coloredWall3.width = parseInt(widthSlider.value);
      coloredWall3.height = parseInt(heightSlider.value);
    }
  }

  if (elementVisibility.segmentedWall3) {
    const widthSlider = document.querySelector('#segmentedWall3Controls .width-slider');
    const heightSlider = document.querySelector('#segmentedWall3Controls .height-slider');
    const spacingSlider = document.querySelector('#segmentedWall3Controls .spacing-slider');
    if (widthSlider && heightSlider && spacingSlider) {
      segmentedWall3.segmentWidth = parseInt(widthSlider.value);
      segmentedWall3.segmentHeight = parseInt(heightSlider.value);
      segmentedWall3.spacing = parseInt(spacingSlider.value);
    }
  }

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
  
  if (elementVisibility.rectMirror) {
    rectangularMirror.angle = rectMirrorAngleSlider ? rectMirrorAngleSlider.value : 15;
    rectangularMirror.draw(ctx);
  }
  
  if (elementVisibility.rectMirror2) {
    rectangularMirror2.angle = rectMirror2AngleSlider ? rectMirror2AngleSlider.value : 15;
    rectangularMirror2.draw(ctx);
  }
  
  if (elementVisibility.rectMirror3) {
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
        
        // Removed updateColorInfo call here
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
        
        // Removed updateColorInfo call here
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
        
        // Removed updateColorInfo call here
        return false;
      }
    }
    
    if (elementVisibility.rectMirror && rectangularMirror.checkCollision(particle)) {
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
        
        // Removed updateColorInfo call here
        return false;
      }
    }
    
    if (elementVisibility.rectMirror2 && rectangularMirror2.checkCollision(particle)) {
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
        
        // Removed updateColorInfo call here
        return false;
      }
    }
    
    if (elementVisibility.rectMirror3 && rectangularMirror3.checkCollision(particle)) {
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
        
        // Removed updateColorInfo call here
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
        
        // Removed updateColorInfo call here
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
        
        // Removed updateColorInfo call here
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
        
        // Removed updateColorInfo call here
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

// Initialize controls
function initializeControls() {
  // Add control event listeners
  Object.entries(elementControls).forEach(([key, control]) => {
    if (!control) return; // Skip if control doesn't exist

    // Light source controls
    if (key.startsWith('light')) {
      const element = key === 'light' ? lightSource : key === 'light2' ? lightSource2 : lightSource3;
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
    }
    
    // Rotation controls for various elements
    if (key.match(/(prism|wall|mirrorDome|rectMirror|coloredWall)/)) {
      const rotationSlider = control.querySelector('.rotation-slider');
      if (rotationSlider) {
        rotationSlider.addEventListener('input', (e) => {
          const element = key.endsWith('2') ? 
            eval(key.replace('2', '2')) : 
            eval(key);
          element.angle = parseInt(e.target.value);
          const label = control.querySelector('label .value');
          if (label) label.textContent = e.target.value;
        });
      }
    }
    
    // Color picker for colored walls
    if (key.startsWith('coloredWall')) {
      const element = key === 'coloredWall' ? coloredWall : key === 'coloredWall2' ? coloredWall2 : coloredWall3;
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
      const element = key === 'magnifyingGlass' ? magnifyingGlass : key === 'magnifyingGlass2' ? magnifyingGlass2 : magnifyingGlass3;
      const sizeSlider = control.querySelector('.size-slider');
      if (sizeSlider) {
        sizeSlider.addEventListener('input', (e) => {
          element.radius = parseInt(e.target.value);
          const label = control.querySelector('label .value');
          if (label) label.textContent = e.target.value;
        });
      }
    }
    
    // Size controls
    const sizeSlider = control.querySelector('.size-slider');
    const widthSlider = control.querySelector('.width-slider');
    const heightSlider = control.querySelector('.height-slider');
    const spacingSlider = control.querySelector('.spacing-slider');

    if (sizeSlider) {
      sizeSlider.addEventListener('input', (e) => {
        const label = control.querySelector('label .value');
        if (label) label.textContent = e.target.value;
      });
    }

    if (widthSlider) {
      widthSlider.addEventListener('input', (e) => {
        const label = widthSlider.parentElement.querySelector('label .value');
        if (label) label.textContent = e.target.value;
      });
    }

    if (heightSlider) {
      heightSlider.addEventListener('input', (e) => {
        const label = heightSlider.parentElement.querySelector('label .value');
        if (label) label.textContent = e.target.value;
      });
    }

    if (spacingSlider) {
      spacingSlider.addEventListener('input', (e) => {
        const label = spacingSlider.parentElement.querySelector('label .value');
        if (label) label.textContent = e.target.value;
      });
    }
  });
}

// ... rest of the existing code ...