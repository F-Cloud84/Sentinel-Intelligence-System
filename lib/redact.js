/**
 * Remove obvious identifiers before text is sent to the AI service.
 * Pattern-based, so it can miss identifiers written in unusual ways.
 * Each removal is counted, so the user can see what was taken out.
 */

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
// A run of digits, optionally with spaces, dashes, brackets or dots between them.
const DIGIT_RUN = /\+?\(?\d[\d\s().-]{6,}\d/g;

/**
 * @param {string} text
 * @returns {{ text: string, removed: { email: number, phone: number, number: number } }}
 */
export function redactIdentifiers(text) {
  const removed = { email: 0, phone: 0, number: 0 };

  let out = text.replace(EMAIL, () => {
    removed.email += 1;
    return '[email removed]';
  });

  out = out.replace(DIGIT_RUN, (match) => {
    const digits = match.replace(/\D/g, '').length;
    if (digits >= 16) {
      removed.number += 1;
      return '[number removed]';
    }
    if (digits >= 10) {
      removed.phone += 1;
      return '[phone removed]';
    }
    return match; // short numbers such as dates or ages are kept
  });

  return { text: out, removed };
}

/** Total removals, for display. */
export function totalRemoved(removed) {
  return removed.email + removed.phone + removed.number;
}
