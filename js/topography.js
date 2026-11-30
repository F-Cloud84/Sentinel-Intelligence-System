/**
 * Live topography panel. Decorative dot map with demo pins; no real locations or traffic.
 */
/* exported buildTopography */


const TOPO_PINS = [
  { x: 150, y: 110, color: '#f87171', label: 'Multiple failed sign-ins' },
  { x: 300, y: 150, color: '#fb923c', label: 'New login location' },
  { x: 430, y: 95, color: '#fbbf24', label: 'Breach mention' },
  { x: 380, y: 215, color: '#34d399', label: 'Verified profile' },
];

function buildTopography() {
  const el = document.getElementById('topography');
  if (!el) return;
  const W = 600;
  const H = 300;
  const cols = 72;
  const rows = 36;
  const dx = W / cols;
  const dy = H / rows;
  // Blobby landmass made of ellipses plus a sine wobble, so the dot map reads as terrain.
  const land = (x, y) => {
    const blobs = [
      [130, 120, 110, 70],
      [300, 170, 90, 60],
      [440, 110, 80, 55],
      [500, 220, 50, 30],
    ];
    const wobble = Math.sin(x * 0.07) * 6 + Math.cos(y * 0.11) * 5;
    return blobs.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1 + wobble / 100);
  };
  let dots = '';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * dx + dx / 2;
      const y = r * dy + dy / 2;
      if (land(x, y)) {
        dots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.6" fill="rgba(56,189,248,0.32)"/>`;
      }
    }
  }
  const pins = TOPO_PINS.map(
    (p, i) => `
    <g>
      <circle cx="${p.x}" cy="${p.y}" r="10" fill="${p.color}" fill-opacity="0.2">
        <animate attributeName="r" values="10;22" dur="2.6s" repeatCount="indefinite" begin="${i * 0.5}s"/>
        <animate attributeName="fill-opacity" values="0.35;0" dur="2.6s" repeatCount="indefinite" begin="${i * 0.5}s"/>
      </circle>
      <circle cx="${p.x}" cy="${p.y}" r="4" fill="${p.color}"/>
    </g>
    <text x="${p.x > 380 ? p.x - 10 : p.x + 10}" y="${p.y - 10}" text-anchor="${p.x > 380 ? 'end' : 'start'}" font-size="10" fill="${p.color}" font-family="'JetBrains Mono',monospace">${escapeHtml(p.label)}</text>`
  ).join('');
  el.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Demo topography of identity signals">
      <defs>
        <radialGradient id="topo-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="#0b1118"/>
      <circle cx="300" cy="150" r="130" fill="url(#topo-glow)"/>
      <g fill="none" stroke="rgba(56,189,248,0.18)" stroke-width="0.8">
        <circle cx="300" cy="150" r="60"/><circle cx="300" cy="150" r="100"/><circle cx="300" cy="150" r="140"/>
      </g>
      ${dots}
      ${pins}
    </svg>`;
}
