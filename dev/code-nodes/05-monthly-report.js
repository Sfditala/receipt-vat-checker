// First of the month: last month's receipts as one report for the accountant (HTML → PDF).
const cfg = $('Config').first().json;
const all = $('Read all receipts').all().map((r) => r.json).filter((r) => r.date);
const esc = (s) => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
// The demo button reports the month with the most receipts; the schedule reports last month
const month = $('Send report now').isExecuted
  ? Object.entries(all.reduce((m, r) => ((m[r.date.slice(0, 7)] = (m[r.date.slice(0, 7)] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1])[0]?.[0]
  : $now.minus({ months: 1 }).toFormat('yyyy-MM');
const rows = all.filter((r) => String(r.date).startsWith(month));
if (!rows.length) return [];
const n = (v) => Number(v) || 0;
const ok = rows.filter((r) => r.status === '✅');
const bad = rows.filter((r) => r.status !== '✅');
const sum = (list, k) => list.reduce((s, r) => s + n(r[k]), 0).toFixed(3);
const tr = (r) => `<tr class="${r.status === '✅' ? '' : 'w'}"><td>${esc(r.date)}</td><td><bdi>${esc(r.vendor)}</bdi></td><td>${esc(r.tax_id)}</td><td class="n">${esc(r.subtotal)}</td><td class="n">${esc(r.vat)}</td><td class="n">${esc(r.total)}</td><td>${r.status}</td></tr>`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
body{font-family:Arial,Tahoma,sans-serif;color:#1f2937;font-size:12px;margin:0}
h1{font-size:20px;margin:0 0 4px}.sub{color:#6b7280;margin-bottom:16px}
.k{display:flex;gap:10px;margin:12px 0 18px}.k div{flex:1;border:1px solid #e5e7eb;border-radius:8px;padding:10px}.k b{display:block;font-size:18px}
table{width:100%;border-collapse:collapse;margin-bottom:14px}th,td{border-bottom:1px solid #e5e7eb;padding:6px 8px;text-align:start}th{background:#f3f4f6}
.n{text-align:end;font-variant-numeric:tabular-nums}tr.w td{background:#fff7ed}h2{font-size:14px;margin:18px 0 6px}li{margin-bottom:4px}
</style></head><body>
<h1>${esc(cfg.company)} · Purchase receipts ${month}</h1>
<div class="sub">${rows.length} receipts checked automatically · VAT ${cfg.vat_rate * 100}% · ${esc(cfg.currency)}</div>
<div class="k"><div>Receipts<b>${rows.length}</b></div><div>Passed<b>${ok.length}</b></div><div>Need attention<b>${bad.length}</b></div>
<div>VAT on passed receipts<b>${sum(ok, 'vat')}</b></div><div>Total of passed receipts<b>${sum(ok, 'total')}</b></div></div>
${bad.length ? `<h2>Need attention before filing (${bad.length})</h2><ul>${bad.map((r) => `<li><b><bdi>${esc(r.vendor || r.file)}</bdi></b> · ${esc(r.date)} · ${esc(r.total)}: ${esc(r.issues)}</li>`).join('')}</ul>` : ''}
<h2>All receipts</h2>
<table><tr><th>Date</th><th>Vendor</th><th>Tax no.</th><th class="n">Subtotal</th><th class="n">VAT</th><th class="n">Total</th><th></th></tr>
${rows.sort((a, b) => (a.date > b.date ? 1 : -1)).map(tr).join('')}</table>
<div class="sub">Receipts marked ⚠️ are not counted in the totals above.</div></body></html>`;
return [{ json: { month, html, count: rows.length, flagged: bad.length, file_name: `receipts-${month}.pdf`,
  subject: `Purchase receipts ${month}: ${rows.length} checked, ${bad.length} need attention`, to: cfg.accountant_email } }];
