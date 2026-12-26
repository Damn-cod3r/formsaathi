import { FIELDS } from './fields.js';

/** OCR often mixes up letters. Fix the common cases in words that matter. */
export const tidy = (t) => t.normalize('NFC').replace(/[|]/g, 'I').replace(/[’‘`´]/g, "'").replace(/\b[Il1]FSC\b|\bIF5C\b/g, 'IFSC').replace(/\bPIN\s*Cod[eo]\b/gi, 'PIN Code').replace(/[ \t]+/g, ' ');

const LABEL = /^\s*(?:\(?[0-9ivx]{1,3}[.)]\s*|[-•*]\s*)?([\p{L}][\p{L}\p{M}'’/&(). -]{2,60}?)\s*(?:\*|:|[_.…]{3,}|\[\s?\])/u;

/**
 * Find the known fields in a form, in the order they appear.
 * -> {found: [{id, line}], unknown: ["Name of taluk", ...]}
 * unknown = labels that look like a field but have no explanation here.
 */
export function readForm(text) {
  const found = [], unknown = [];
  for (const line of tidy(text).split(/\r?\n/)) {
    if (!line.trim()) continue;
    let rest = line;
    const hits = [];
    for (const f of FIELDS) { // earlier, more exact fields take their words first
      const m = f.find.exec(rest);
      if (!m) continue;
      hits.push({ id: f.id, at: m.index });
      rest = rest.slice(0, m.index) + ' '.repeat(m[0].length) + rest.slice(m.index + m[0].length);
    }
    hits.sort((a, b) => a.at - b.at).forEach((h) => { if (!found.some((x) => x.id === h.id)) found.push({ id: h.id, line: line.trim() }); });
    const label = LABEL.exec(line)?.[1].trim();
    if (!hits.length && label && !unknown.includes(label) && unknown.length < 20) unknown.push(label);
  }
  return { found, unknown };
}

/** Search box: match names in all three languages. */
export function search(q) {
  const s = q.trim().toLowerCase();
  return s ? FIELDS.filter((f) => [f.en, f.hi, f.ta].some((x) => x[0].toLowerCase().includes(s)) || f.find.test(q)) : FIELDS;
}
