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

// What a perfect reading would return, in the model's JSON shape. The handwritten receipt comes
// back the way the model actually returned it in testing: Arabic-Indic digits, ٫ as the decimal point.
const hind = (s) => String(s).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]).replace('.', '٫');
const answers = RECEIPTS.map((r) => {
  const hw = r.style === 'handwritten';
  const x = { vendor: r.vendor, tax_id: r.tax_id, invoice_no: r.no, currency: 'JOD', items: r.items,
    date: hw ? hind(r.date.split('-').reverse().join('/')) : r.date,
    subtotal: hw ? hind(r.subtotal) : r.subtotal, vat_amount: hw ? hind(r.vat) : r.vat, total: hw ? hind(r.total) : r.total,
    handwritten: hw, unreadable_fields: [] };
  return { json: { content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: '```json\n' + JSON.stringify(x) + '\n```' }] } };
});

const nodes = { Config: [{ json: cfg }], 'Collect receipts': truth.map((t) => ({ json: { file: t.file, source: 'demo' } })), 'Read past receipts': [], 'Read receipt (AI)': answers };
const $ = (n) => ({ first: () => nodes[n][0], all: () => nodes[n] });
const $now = { toFormat: () => '2026-11-28 10:00' };
const check = new Function('$', '$input', '$now', readFileSync(join(here, 'code-nodes', '03-check.js'), 'utf8'));
const rows = check($, { all: () => [] }, $now);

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
