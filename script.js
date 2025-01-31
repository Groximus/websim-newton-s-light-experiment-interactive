// Update the createParticles function to use the spawn width:
function createParticles(source, intensitySlider, speedSlider, angleSlider) {
  const intensity = intensitySlider ? intensitySlider.value / 100 * 5 : 0.15;
  const particleCount = Math.floor(intensity * 3);
  const baseSpeed = speedSlider ? speedSlider.value / 20 : 4.5;
  const lightAngle = angleSlider ? (angleSlider.value * Math.PI) / 180 : 0;
  
  // Get width slider value
  const widthSlider = angleSlider ? angleSlider.parentElement.parentElement.querySelector('.width-slider') : null;
  const spawnWidth = widthSlider ? widthSlider.value : 45;
  
  for (let i = 0; i < particleCount; i++) {
    const speedVariation = baseSpeed * 0.2;
    const randomSpeed = baseSpeed + (Math.random() * speedVariation * 2 - speedVariation);
    
    const particle = new ColorParticle(
      source.x,
      source.y + (Math.random() * spawnWidth - spawnWidth/2), // Use spawn width here
      'white',
      randomSpeed
    );
    
    particle.velocity.x = randomSpeed * Math.cos(lightAngle);
    particle.velocity.y = randomSpeed * Math.sin(lightAngle);
    
    particles.push(particle);
  }
}