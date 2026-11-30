/**
 * Identity graph SVG rendering
 */
/* exported buildGraph */


/**
 * Build and render the identity graph
 */
function buildGraph() {
  const svg = document.getElementById('identity-graph');
  let html = `
    <defs>
      <filter id="node-glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="2.5" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <g fill="none" stroke="rgba(56,189,248,0.10)" stroke-width="0.8">
      <circle cx="140" cy="140" r="70"/><circle cx="140" cy="140" r="104"/>
    </g>`;

  // Connection lines
  GRAPH_NODES.forEach((n) => {
    const sw = n.risk === 'critical' ? '1.5' : '0.8';
    const da = n.risk === 'low' ? 'none' : '5 3';
    html += `<line x1="140" y1="140" x2="${n.x}" y2="${n.y}" stroke="${n.color}" stroke-width="${sw}" opacity="0.4" stroke-dasharray="${da}"/>`;
  });

  // Pulse rings for critical/high risk nodes
  GRAPH_NODES.filter((n) => n.risk === 'critical' || n.risk === 'high').forEach((n, i) => {
    html += `
      <circle cx="${n.x}" cy="${n.y}" r="21" fill="none" stroke="${n.color}" stroke-width="1.2">
        <animate attributeName="r" values="21;34" dur="2.4s" repeatCount="indefinite" begin="${i * 0.4}s"/>
        <animate attributeName="opacity" values="0.55;0" dur="2.4s" repeatCount="indefinite" begin="${i * 0.4}s"/>
      </circle>
    `;
  });

  // Node circles and labels
  GRAPH_NODES.forEach((n) => {
    html += `
      <circle cx="${n.x}" cy="${n.y}" r="17" fill="${n.color}" fill-opacity="0.22" stroke="${n.color}" stroke-width="1.4" filter="url(#node-glow)"/>
      <text x="${n.x}" y="${n.y}" text-anchor="middle" dominant-baseline="central" font-size="8" fill="${n.color}" font-family="'JetBrains Mono',monospace" font-weight="500">${n.short}</text>
      <text x="${n.x}" y="${n.y + 27}" text-anchor="middle" font-size="7" fill="rgba(148,163,184,0.75)" font-family="'JetBrains Mono',monospace">${n.label}</text>
    `;
  });

  // Centre rotating ring
  html += `
    <circle cx="140" cy="140" r="48" fill="none" stroke="#38bdf8" stroke-width="0.8" stroke-dasharray="7 4" opacity="0.3">
      <animateTransform attributeName="transform" type="rotate" from="0 140 140" to="360 140 140" dur="10s" repeatCount="indefinite"/>
    </circle>
  `;

  // Centre dot and label
  html += `
    <circle cx="140" cy="140" r="30" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="1.5" filter="url(#node-glow)"/>
    <text x="140" y="137" text-anchor="middle" font-size="7.5" fill="#38bdf8" font-family="'JetBrains Mono',monospace" font-weight="500" letter-spacing="1">YOU</text>
    <text x="140" y="149" text-anchor="middle" font-size="6.5" fill="rgba(56,189,248,0.55)" font-family="'JetBrains Mono',monospace">Alex Chen</text>
  `;

  svg.innerHTML = html;

  // Update legend
  document.getElementById('graph-legend').innerHTML = createGraphLegend();
}