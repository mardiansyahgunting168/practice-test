// Validates every course data file in src/data/courses.
// Run: node scripts/validate-data.mjs  (exits 1 on any problem)
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../src/data/courses/', import.meta.url));
const files = readdirSync(dir).filter((f) => f.endsWith('.json'));
const errors = [];
const isText = (v) => typeof v === 'string' && v.trim().length > 0;

for (const file of files) {
  const err = (msg) => errors.push(`${file}: ${msg}`);
  let c;
  try {
    c = JSON.parse(readFileSync(join(dir, file), 'utf8'));
  } catch (e) {
    err(`invalid JSON (${e.message})`);
    continue;
  }
  for (const k of ['slug', 'title', 'code', 'description']) if (!isText(c[k])) err(`missing ${k}`);
  if (c.slug && `${c.slug}.json` !== file) err(`slug "${c.slug}" does not match file name`);
  if (!Array.isArray(c.sessions) || c.sessions.length === 0) err('sessions must be a non-empty array');
  const sessionNumbers = new Set();
  for (const s of c.sessions ?? []) {
    const where = `session ${s.number}`;
    if (!Number.isInteger(s.number)) err('session without integer number');
    if (sessionNumbers.has(s.number)) err(`duplicate ${where}`);
    sessionNumbers.add(s.number);
    if (!isText(s.title)) err(`${where}: missing title`);
    if (!Array.isArray(s.summary) || !s.summary.every(isText) || s.summary.length === 0) err(`${where}: summary must be non-empty string[]`);
    if (!Array.isArray(s.keyPoints) || !s.keyPoints.every(isText) || s.keyPoints.length === 0) err(`${where}: keyPoints must be non-empty string[]`);
    if (s.formulas !== undefined && (!Array.isArray(s.formulas) || !s.formulas.every((f) => isText(f.name) && isText(f.formula)))) err(`${where}: formulas must be {name, formula}[]`);
    if (!Array.isArray(s.links) || !s.links.every((l) => isText(l.label) && /^https?:\/\//.test(l.url ?? ''))) err(`${where}: links must be {label, url}[]`);
  }
  const qs = c.questions ?? [];
  if (qs.length < 90) err(`only ${qs.length} questions (need ~100)`);
  const ids = new Set();
  const answerCounts = [0, 0, 0, 0];
  const stems = new Set();
  for (const q of qs) {
    const where = `question ${q.id}`;
    if (!isText(q.id) || ids.has(q.id)) err(`${where}: missing or duplicate id`);
    ids.add(q.id);
    if (!sessionNumbers.has(q.session)) err(`${where}: unknown session ${q.session}`);
    for (const k of ['question', 'hint', 'explanation']) if (!isText(q[k])) err(`${where}: missing ${k}`);
    if (!Array.isArray(q.options) || q.options.length !== 4 || !q.options.every(isText)) err(`${where}: options must be 4 strings`);
    else if (new Set(q.options.map((o) => o.trim().toLowerCase())).size !== 4) err(`${where}: duplicate options`);
    else if (q.options.some((o) => /semua (jawaban|benar|salah)|di atas/i.test(o))) err(`${where}: options must not reference other options (they are shuffled)`);
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) err(`${where}: answer must be 0-3`);
    else answerCounts[q.answer]++;
    const stem = (q.question ?? '').trim().toLowerCase();
    if (stems.has(stem)) err(`${where}: duplicate question text`);
    stems.add(stem);
  }
  console.log(`${file}: ${c.sessions?.length ?? 0} sessions, ${qs.length} questions, answer positions A-D = ${answerCounts.join('/')}`);
}

if (files.length === 0) errors.push('no course files found');
if (errors.length) {
  console.error(`\n${errors.length} problem(s):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('OK');
