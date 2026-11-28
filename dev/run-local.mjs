// Offline test of the checks: runs 03-check.js on the true values of the 20 receipts,
// as if the model had read every receipt perfectly. Every planted problem must be caught,
// and nothing else may be flagged.   node dev/run-local.mjs
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const truth = JSON.parse(readFileSync(join(here, '..', 'data', 'receipts', 'truth.json'), 'utf8'));
const cfg = new Function(readFileSync(join(here, 'code-nodes', '01-config.js'), 'utf8'))()[0].json;
const { RECEIPTS } = await import('./receipts.mjs');

// What a perfect reading would return, in the model's JSON shape
const answers = RECEIPTS.map((r) => ({ json: { text: JSON.stringify({ vendor: r.vendor, tax_id: r.tax_id, invoice_no: r.no, date: r.date, currency: 'JOD',
  items: r.items, subtotal: r.subtotal, vat_amount: r.vat, total: r.total, handwritten: r.style === 'handwritten', unreadable_fields: [] }) } }));

const nodes = { Config: [{ json: cfg }], 'Collect receipts': truth.map((t) => ({ json: { file: t.file, source: 'demo' } })), 'Read past receipts': [] };
const $ = (n) => ({ first: () => nodes[n][0], all: () => nodes[n] });
const $now = { toFormat: () => '2026-11-28 10:00' };
const check = new Function('$', '$input', '$now', readFileSync(join(here, 'code-nodes', '03-check.js'), 'utf8'));
const rows = check($, { all: () => answers }, $now);

const KIND = { 'flag:vat': /VAT/, 'flag:total': /total written/, 'flag:tax_id': /tax number/, 'flag:duplicate': /duplicate/ };
let pass = 0;
for (const [i, t] of truth.entries()) {
  const row = rows[i].json;
  const ok = t.expected === 'ok' ? row.status === '✅' : row.status === '⚠️' && KIND[t.expected].test(row.issues);
  pass += ok;
  console.log(`${ok ? '✅' : '❌'} ${t.id} ${t.planted.padEnd(12)} → ${row.status} ${row.issues}`);
}
console.log(`\n${pass}/${truth.length} as expected`);
process.exit(pass === truth.length ? 0 : 1);
