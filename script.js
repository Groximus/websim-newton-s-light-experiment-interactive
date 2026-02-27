// Clamp wavelength to simulation boundaries (400nm - 800nm)
    particle.wavelength = Math.max(400, Math.min(800, particle.wavelength));
    
    const newHex = wavelengthToHex(particle.wavelength);