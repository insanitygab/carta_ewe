(() => {
  const pts = (cx, cy, R, r, n) => {
    const out = [];
    for (let k = 0; k < n * 2; k++) {
      const ang = -Math.PI / 2 + (k * Math.PI) / n;
      const rad = k % 2 ? r : R;
      out.push((cx + rad * Math.cos(ang)).toFixed(1) + ',' + (cy + rad * Math.sin(ang)).toFixed(1));
    }
    return out.join(' ');
  };
  const star = (cx, cy, R, r, n, fill) => `<polygon points="${pts(cx, cy, R, r, n)}" fill="${fill}"/>`;
  window.ARCANOS_VERSO = `<svg viewBox="0 0 100 154" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="gVerso" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a1a55"/><stop offset="1" stop-color="#4b2142"/></linearGradient></defs>
    <rect width="100" height="154" fill="url(#gVerso)"/>
    <rect x="5" y="5" width="90" height="144" rx="5" fill="none" stroke="#f2c879" stroke-width="1.4"/>
    <rect x="9" y="9" width="82" height="136" rx="3" fill="none" stroke="#f2c879" stroke-width=".6" opacity=".7"/>
    <circle cx="50" cy="77" r="27" fill="none" stroke="#f2c879" stroke-width="1"/>
    <circle cx="50" cy="77" r="22" fill="none" stroke="#f2c879" stroke-width=".5" stroke-dasharray="2 2"/>
    ${star(50, 77, 21, 8, 8, '#f2c879')}
    <circle cx="50" cy="77" r="4.5" fill="#2a1a55"/>
    ${star(20, 24, 5, 1.8, 4, '#f2c879')}${star(80, 24, 5, 1.8, 4, '#f2c879')}${star(20, 130, 5, 1.8, 4, '#f2c879')}${star(80, 130, 5, 1.8, 4, '#f2c879')}
    ${star(50, 22, 3.4, 1.3, 4, '#f2c879')}${star(50, 132, 3.4, 1.3, 4, '#f2c879')}
  </svg>`;
})();
