/**
 * Audit log for the analysis endpoint. Records what happened, never what was typed.
 * Only the whitelisted fields below are written, so user text cannot leak into logs
 * even if a caller passes it in by mistake.
 */

const FIELDS = ['outcome', 'status', 'durationMs', 'removedTotal'];

/**
 * @param {string} event - short name, for example 'analyse'
 * @param {Record<string, unknown>} [fields]
 * @param {(line: string) => void} [write] - injectable for tests
 * @returns {object} the record that was written
 */
export function auditEvent(event, fields = {}, write = (line) => console.log(line)) {
  const record = { time: new Date().toISOString(), event };
  for (const key of FIELDS) {
    if (fields[key] !== undefined) record[key] = fields[key];
  }
  write(JSON.stringify(record));
  return record;
}
