/**
 * DEMO DATA. Every person, account, threat, score and timestamp in this file is
 * invented for illustration. None of it comes from a real scan.
 */
/* exported THREATS, PLATFORMS, REP_DATA, LIVE_ALERTS, TIMELINE, RECS, SCAN_BARS, SEV, GRAPH_NODES, AI_EXAMPLES, REP_PLATFORMS, OVERVIEW_METRICS, THREAT_METRICS, REPUTATION_METRICS, FOOTPRINT_METRICS, IMG_INTEL */


const THREATS = [
  {
    id: 1,
    sev: 'critical',
    type: 'Data Breach',
    platform: 'Pastebin',
    title: 'Email + password in credential dump',
    detail:
      'Your email and bcrypt hash found in a 2.4M-record credential list shared publicly on Pastebin. Immediate password rotation advised.',
    date: '12 min ago',
  },
  {
    id: 2,
    sev: 'high',
    type: 'Impersonation',
    platform: 'Instagram',
    title: 'Fake account using your photos',
    detail:
      'Account @alexchenofficial_ is using 6 of your profile images and has accumulated 234 followers. Platform report filed.',
    date: '1 week ago',
  },
  {
    id: 3,
    sev: 'high',
    type: 'Dark Web',
    platform: 'Telegram',
    title: 'Personal data listed in dark web channel',
    detail:
      'Your email and partial home address are listed in a dark web Telegram data-exchange thread with ~4,000 subscribers.',
    date: '5 days ago',
  },
  {
    id: 4,
    sev: 'medium',
    type: 'Exposure',
    platform: 'Facebook',
    title: 'Phone number publicly indexed',
    detail:
      'Your mobile number is visible on your Facebook profile and has been crawled by Google, Bing, and 3 data broker sites.',
    date: '2 weeks ago',
  },
  {
    id: 5,
    sev: 'medium',
    type: 'Reputation',
    platform: 'Twitter/X',
    title: 'Negative viral mention detected',
    detail:
      'A thread referencing your name negatively in context of past employment reached 1.2K impressions and 47 retweets.',
    date: '3 weeks ago',
  },
  {
    id: 6,
    sev: 'low',
    type: 'Image Track',
    platform: 'Pinterest',
    title: 'Profile photo re-indexed on new site',
    detail: 'Your profile photo was found on a Pinterest board under a different name. Likely scraping, no impersonation intent detected.',
    date: '2 days ago',
  },
];

const PLATFORMS = [
  { name: 'LinkedIn', risk: 'low', status: 'Verified', followers: '1,247', color: '#34d399', icon: 'in' },
  { name: 'Twitter/X', risk: 'medium', status: 'Active', followers: '342', color: '#fbbf24', icon: 'X' },
  { name: 'Instagram', risk: 'high', status: '⚠ Impersonation', followers: '891', color: '#fb923c', icon: 'ig' },
  { name: 'GitHub', risk: 'low', status: 'Verified', followers: '156', color: '#34d399', icon: 'gh' },
  { name: 'Reddit', risk: 'medium', status: 'Detected', followers: '—', color: '#fbbf24', icon: 'rd' },
  { name: 'Facebook', risk: 'high', status: '⚠ Phone Exposed', followers: '234', color: '#fb923c', icon: 'fb' },
  { name: 'Pastebin', risk: 'critical', status: '🔴 BREACH DATA', followers: '—', color: '#f87171', icon: 'pb' },
  { name: 'Dark Web', risk: 'critical', status: '🔴 DETECTED', followers: '—', color: '#f87171', icon: 'dw' },
];

const REP_DATA = [
  { month: 'Jan', score: 72, mentions: 12 },
  { month: 'Feb', score: 68, mentions: 18 },
  { month: 'Mar', score: 75, mentions: 24 },
  { month: 'Apr', score: 71, mentions: 15 },
  { month: 'May', score: 78, mentions: 31 },
  { month: 'Jun', score: 74, mentions: 22 },
  { month: 'Jul', score: 82, mentions: 28 },
];

const LIVE_ALERTS = [
  '🔴  CRITICAL: Email found in fresh credential dump — action required',
  '🟠  HIGH: Fake Instagram account detected using your photos',
  '🟠  HIGH: Personal data listed in dark web Telegram channel',
  '🔵  SCAN: 847 sources checked — 6 threats identified across 8 platforms',
  '🟡  MED: Phone number publicly indexed on 3 major search engines',
  '🔵  INFO: Reputation score +4 this week (82/100)',
];

const TIMELINE = [
  { time: '12 min ago', type: 'critical', msg: 'Email + password found in credential dump on Pastebin' },
  { time: '2h ago', type: 'scan', msg: 'Routine scan complete: 847 sources checked' },
  { time: '3h ago', type: 'info', msg: 'LinkedIn profile indexed by 3 new search engines' },
  { time: 'Yesterday', type: 'high', msg: 'Suspicious domain alexchen-official.com registered' },
  { time: '2 days ago', type: 'high', msg: 'New dark web Telegram post references your email' },
  { time: '5 days ago', type: 'medium', msg: 'Facebook phone exposure confirmed on 4 data brokers' },
];

const RECS = [
  { p: 'immediate', t: 'Rotate all passwords exposed in the Pastebin breach', c: '#f87171' },
  { p: 'immediate', t: 'Report and request removal of the fake Instagram account', c: '#fb923c' },
  { p: 'soon', t: 'Remove phone number from public Facebook profile', c: '#fbbf24' },
  { p: 'soon', t: 'Enable 2FA on all primary accounts', c: '#fbbf24' },
  { p: 'eventually', t: 'Request removal from data broker sites indexing your phone', c: '#34d399' },
];

const SCAN_BARS = [
  { label: 'Sources Scanned', val: '847 / 1,200', color: '#38bdf8', pct: 71 },
  { label: 'Platforms Monitored', val: '8 active', color: '#34d399', pct: 100 },
  { label: 'Image Matches', val: '3 found', color: '#fb923c', pct: 38 },
  { label: 'Dark Web Coverage', val: '67%', color: '#a78bfa', pct: 67 },
];

const SEV = {
  critical: { color: '#f87171', label: 'CRITICAL' },
  high: { color: '#fb923c', label: 'HIGH' },
  medium: { color: '#fbbf24', label: 'MEDIUM' },
  low: { color: '#34d399', label: 'LOW' },
  scan: { color: '#38bdf8', label: 'SCAN' },
  info: { color: '#94a3b8', label: 'INFO' },
};

const GRAPH_NODES = [
  { x: 140, y: 36, label: 'LinkedIn', short: 'LI', risk: 'low', color: '#34d399' },
  { x: 212, y: 66, label: 'Email', short: '@', risk: 'critical', color: '#f87171' },
  { x: 241, y: 140, label: 'Twitter', short: 'X', risk: 'medium', color: '#fbbf24' },
  { x: 212, y: 214, label: 'Insta', short: 'IG', risk: 'high', color: '#fb923c' },
  { x: 140, y: 244, label: 'GitHub', short: 'GH', risk: 'low', color: '#34d399' },
  { x: 68, y: 214, label: 'Phone', short: '☎', risk: 'medium', color: '#fbbf24' },
  { x: 39, y: 140, label: 'Images', short: '📷', risk: 'high', color: '#fb923c' },
  { x: 68, y: 66, label: 'DarkWeb', short: '⚠', risk: 'critical', color: '#f87171' },
];

const AI_EXAMPLES = [
  "I use the same username 'alexchen42' across Twitter, Reddit, GitHub, and LinkedIn",
  'My Facebook profile is set to public and shows my employer, city, and phone number',
  'I found a website using my name and old photos I never posted there',
];

const REP_PLATFORMS = [
  { name: 'LinkedIn', score: 92, tone: 'Professional', color: '#34d399' },
  { name: 'Twitter/X', score: 71, tone: 'Mixed', color: '#fbbf24' },
  { name: 'Instagram', score: 58, tone: 'At risk', color: '#fb923c' },
  { name: 'GitHub', score: 89, tone: 'Strong', color: '#34d399' },
];

const OVERVIEW_METRICS = [
  { label: 'Exposure Score', value: '67/100', sub: '↑ 3 pts this month', color: '#fb923c' },
  { label: 'Active Threats', value: '6', sub: '2 critical, 2 high', color: '#f87171' },
  { label: 'Reputation Score', value: '82/100', sub: '↑ 4 pts this week', color: '#34d399' },
  { label: 'Platforms Found', value: '8', sub: '2 critical alerts', color: '#38bdf8' },
];

const THREAT_METRICS = [
  { label: 'Critical', value: '2', color: '#f87171' },
  { label: 'High', value: '2', color: '#fb923c' },
  { label: 'Medium', value: '2', color: '#fbbf24' },
  { label: 'Low', value: '1', color: '#34d399' },
];

const REPUTATION_METRICS = [
  { label: 'Overall Score', value: '82/100', sub: 'Top 18% of users', color: '#34d399' },
  { label: 'Monthly Mentions', value: '28', sub: '↑ 27% from last month', color: '#38bdf8' },
  { label: 'Negative Sentiment', value: '3.6%', sub: '↓ improving', color: '#fbbf24' },
];

const FOOTPRINT_METRICS = [
  { label: 'Platforms Found', value: '8', sub: 'Across 4 categories', color: '#38bdf8' },
  { label: 'Image Matches', value: '14', sub: '3 on unknown sites', color: '#fb923c' },
  { label: 'Public Mentions', value: '341', sub: 'Last 12 months', color: '#a78bfa' },
  { label: 'Data Brokers', value: '7', sub: 'Holding your info', color: '#fbbf24' },
];

const IMG_INTEL = [
  { site: 'Pinterest', count: 3, sev: 'low', note: 'Likely scraping' },
  { site: 'Instagram (fake)', count: 6, sev: 'high', note: 'Impersonation account' },
  { site: 'Google Images', count: 4, sev: 'medium', note: 'Indexed profile photo' },
];