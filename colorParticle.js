// Map wavelength 400–800 nm to intensity 0–1
      // 800nm (infrared / white) = brightest
      // 400nm (violet) = darkest
      const clamped = Math.max(400, Math.min(800, wl));
      let intensity = (clamped - 400) / 400; // 400 -> 0, 800 -> 1

      // For non-white colors near infrared, make brightness more restrictive:
      // wavelengths >= 700nm get progressively dimmer toward 700nm,
      // while 800nm stays at full brightness.