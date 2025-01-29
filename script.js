function createParticles() {
  const intensity = intensitySlider.value / 100;
  const particleCount = Math.floor(intensity * 40); // Doubled from 20
  const speed = speedSlider.value / 10;
  
  for (let i = 0; i < particleCount; i++) {
    const particle = new ColorParticle(
      lightSource.x,
      lightSource.y + (Math.random() * 30), // Reduced from 60 to make light source less tall
      'white',
      speed
    );
    particles.push(particle);
  }
}