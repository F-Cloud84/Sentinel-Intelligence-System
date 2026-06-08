/**
 * Export functionality for reports (CSV, JSON, PDF simulation)
 */

/**
 * Export threats data as CSV
 */
function exportThreatsAsCSV() {
  const headers = ['ID', 'Severity', 'Type', 'Platform', 'Title', 'Date'];
  const rows = THREATS.map((t) => [t.id, t.sev, t.type, t.platform, t.title, t.date]);

  const csv = [
    headers.join(','),
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
  ].join('\n');

  downloadFile(csv, 'threats-report.csv', 'text/csv');
}

/**
 * Export dashboard data as JSON
 */
function exportDashboardAsJSON() {
  const data = {
    exportDate: new Date().toISOString(),
    threats: THREATS,
    platforms: PLATFORMS,
    reputation: REP_DATA,
    timeline: TIMELINE,
    recommendations: RECS,
  };

  const json = JSON.stringify(data, null, 2);
  downloadFile(json, 'dashboard-report.json', 'application/json');
}

/**
 * Generate and download a text-based report
 */
function exportAsTextReport() {
  const report = generateTextReport();
  downloadFile(report, 'identity-report.txt', 'text/plain');
}

/**
 * Generate comprehensive text report
 * @returns {string} Formatted report
 */
function generateTextReport() {
  const date = new Date().toLocaleString();
  const lines = [
    '═══════════════════════════════════════════════════════',
    'SENTINEL - DIGITAL IDENTITY INTELLIGENCE REPORT',
    '═══════════════════════════════════════════════════════',
    `Generated: ${date}`,
    `User: Alex Chen`,
    '',
    '─── EXECUTIVE SUMMARY ───',
    'Exposure Score: 67/100',
    'Active Threats: 6',
    'Reputation Score: 82/100',
    'Platforms Found: 8',
    '',
    '─── CRITICAL THREATS ───',
  ];

  THREATS.filter((t) => t.sev === 'critical').forEach((t) => {
    lines.push(`• ${t.title}`);
    lines.push(`  Platform: ${t.platform}`);
    lines.push(`  Date: ${t.date}`);
    lines.push('');
  });

  lines.push('─── RECOMMENDATIONS ───');
  RECS.forEach((r) => {
    lines.push(`[${r.p.toUpperCase()}] ${r.t}`);
  });

  lines.push('');
  lines.push('─── MONITORED PLATFORMS ───');
  PLATFORMS.forEach((p) => {
    lines.push(`• ${p.name} (Risk: ${p.risk.toUpperCase()})`);
  });

  lines.push('');
  lines.push('═══════════════════════════════════════════════════════');
  lines.push('End of Report');
  lines.push('═══════════════════════════════════════════════════════');

  return lines.join('\n');
}

/**
 * Download file to user's device
 * @param {string} content - File content
 * @param {string} filename - Filename
 * @param {string} mimeType - MIME type
 */
function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Copy report to clipboard
 */
function copyReportToClipboard() {
  const report = generateTextReport();
  navigator.clipboard.writeText(report).then(() => {
    showNotification('Report copied to clipboard', 'success');
  });
}
