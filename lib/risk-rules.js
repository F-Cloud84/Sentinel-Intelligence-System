/**
 * Deterministic identity-risk assessment.
 *
 * Input: structured answers the user chooses to give (see SIGNALS). Each answer is
 * "yes", "no" or "unknown". There are no external lookups and nothing is stored.
 * Output: a score, a level, and one finding per triggered rule, each with its reason.
 * The same input always gives the same output. An AI model may explain the result,
 * but it does not produce or change it.
 */

/** @typedef {'yes' | 'no' | 'unknown'} Answer */

export const SIGNALS = {
  reusesPasswords: 'Uses the same password on more than one site',
  emailUsedAsLogin: 'Uses one email address as the login for most accounts',
  noTwoFactorOnEmail: 'Two-factor sign-in is not on for the main email account',
  noPasswordManager: 'Does not use a password manager',
  publicProfileShowsLocation: 'Public profiles show home town or workplace',
  sameUsernameEverywhere: 'Uses the same username on most platforms',
  knowsOfBreach: 'Knows an account of theirs appeared in a data breach',
  recoveryPhoneOrEmailOld: 'Recovery email or phone is one they no longer control',
};

/**
 * Each rule fires when its condition is met. Weights are points added to the score.
 * A rule with an unknown answer does not fire, but it lowers confidence.
 */
export const RULES = [
  { id: 'R1', signal: 'reusesPasswords', fires: 'yes', weight: 25, severity: 'high', title: 'Password reuse',
    rationale: 'A breach of one site can expose every account that shares its password.' },
  { id: 'R2', signal: 'noTwoFactorOnEmail', fires: 'yes', weight: 20, severity: 'high', title: 'Email without two-factor sign-in',
    rationale: 'The main email account is the recovery route for most other accounts.' },
  { id: 'R3', signal: 'noPasswordManager', fires: 'yes', weight: 10, severity: 'medium', title: 'No password manager',
    rationale: 'Unique passwords are hard to keep without a manager.' },
  { id: 'R4', signal: 'emailUsedAsLogin', fires: 'yes', weight: 10, severity: 'medium', title: 'One email used everywhere',
    rationale: 'A single email makes it easier to link accounts and to target phishing.' },
  { id: 'R5', signal: 'sameUsernameEverywhere', fires: 'yes', weight: 10, severity: 'medium', title: 'Same username across platforms',
    rationale: 'A username that is reused links profiles together for anyone searching.' },
  { id: 'R6', signal: 'publicProfileShowsLocation', fires: 'yes', weight: 10, severity: 'medium', title: 'Location or workplace is public',
    rationale: 'Public details help impersonation and targeted phishing.' },
  { id: 'R7', signal: 'knowsOfBreach', fires: 'yes', weight: 15, severity: 'high', title: 'Known exposure',
    rationale: 'A breach that is already known may have exposed credentials or personal data.' },
  { id: 'R8', signal: 'recoveryPhoneOrEmailOld', fires: 'yes', weight: 10, severity: 'medium', title: 'Outdated recovery details',
    rationale: 'An account recovered through details you no longer control can be taken over.' },
];

export const LEVELS = [
  { min: 60, level: 'high' },
  { min: 30, level: 'medium' },
  { min: 0, level: 'low' },
];

/**
 * @param {Record<string, Answer>} answers
 * @returns {{
 *   score: number,
 *   level: 'low' | 'medium' | 'high',
 *   confidence: 'low' | 'medium' | 'high',
 *   answered: number,
 *   total: number,
 *   findings: { id: string, title: string, severity: string, rationale: string, signal: string }[],
 * }}
 */
export function assessRisk(answers) {
  const clean = {};
  for (const key of Object.keys(SIGNALS)) {
    const v = answers?.[key];
    clean[key] = v === 'yes' || v === 'no' ? v : 'unknown';
  }

  const findings = RULES
    .filter((r) => clean[r.signal] === r.fires)
    .map((r) => ({ id: r.id, title: r.title, severity: r.severity, rationale: r.rationale, signal: r.signal }));

  const raw = RULES
    .filter((r) => clean[r.signal] === r.fires)
    .reduce((sum, r) => sum + r.weight, 0);
  const score = Math.min(100, raw);
  const level = LEVELS.find((l) => score >= l.min).level;

  const total = Object.keys(SIGNALS).length;
  const answered = Object.values(clean).filter((v) => v !== 'unknown').length;
  const share = answered / total;
  const confidence = share >= 0.75 ? 'high' : share >= 0.4 ? 'medium' : 'low';

  return { score, level, confidence, answered, total, findings };
}
