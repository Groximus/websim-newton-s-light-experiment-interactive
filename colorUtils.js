// Shared color helpers extracted from script.js

export function lerpHex(colorA, colorB, t) {
  const parse = (c) => {
    let hex = (c || '#FFFFFF').replace('#', '');
    if (hex.length === 3) hex = hex.split('').map(x => x + x).join('');
    const num = parseInt(hex, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  };
  const [r1, g1, b1] = parse(colorA);
  const [r2, g2, b2] = parse(colorB);
  const resR = Math.round(r1 + (r2 - r1) * t);
  const resG = Math.round(g1 + (g2 - g1) * t);
  const resB = Math.round(b1 + (b2 - b1) * t);
  const f = (n) => n.toString(16).padStart(2, '0');
  return `#${f(resR)}${f(resG)}${f(resB)}`;
}

export function wavelengthToHex(wl) {
  // Extended spectrum includes ultraviolet at 300 nm (rendered as black),
  // then visible 400–700 nm, and infrared at 800 nm (also black).
  const spectrum = [
    { wl: 300, hex: '#000000' }, // Ultraviolet (UV)
    { wl: 400, hex: '#8B00FF' },
    { wl: 420, hex: '#4B0082' },
    { wl: 470, hex: '#0000FF' },
    { wl: 490, hex: '#00FFFF' },
    { wl: 530, hex: '#00FF00' },
    { wl: 580, hex: '#FFFF00' },
    { wl: 620, hex: '#FF7F00' },
    { wl: 700, hex: '#FF0000' },
    { wl: 800, hex: '#000000' }  // Infrared (IR)
  ];
  if (wl <= 300) return spectrum[0].hex;
  if (wl >= 800) return spectrum[spectrum.length - 1].hex;
  for (let i = 0; i < spectrum.length - 1; i++) {
    if (wl >= spectrum[i].wl && wl <= spectrum[i + 1].wl) {
      const t = (wl - spectrum[i].wl) / (spectrum[i + 1].wl - spectrum[i].wl);
      return lerpHex(spectrum[i].hex, spectrum[i + 1].hex, t);
    }
  }
  return '#FFFFFF';
}