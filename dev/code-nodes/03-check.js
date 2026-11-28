// The checks. All maths happens here, in code. The model only copied what was written.
const cfg = $('Config').first().json;
const imgs = $('Collect receipts').all();
const answers = $('Read receipt (AI)').all();
const existing = $('Read past receipts').all().map((r) => String(r.json.dup_key || '')).filter(Boolean);
const TAXID = new RegExp(cfg.tax_id_pattern);
const r3 = (n) => Math.round(n * 1000) / 1000;
const f3 = (n) => (n == null || Number.isNaN(n) ? '' : Number(n).toFixed(3));
const num = (v) => (v === null || v === undefined || v === '' ? null : Number(String(v).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,]/g, '.')));
// Vendor names arrive spelled slightly differently from photo to photo
const normVendor = (s) => String(s || '').replace(/[ًٌٍَُِّْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/^ال|\sال/g, ' ').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();

const isoDate = (d) => {
  const s = String(d || '').replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).trim();
  let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/); if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/); if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return s;
};
const answerText = (j) => {
  const parts = j.content?.parts || j.candidates?.[0]?.content?.parts || (Array.isArray(j.content) ? j.content : null);
  const t = Array.isArray(parts) ? parts.map((p) => p.text || '').join('') : (j.text ?? j.output ?? '');
  return String(t).trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
};

const seen = new Set(existing);
const now = $now.toFormat('yyyy-MM-dd HH:mm');
return answers.map((item, i) => {
  const src = imgs[i].json;
  const issues = [];
  let x = {};
  try { const t = answerText(item.json); x = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); } catch (e) { issues.push('could not read the receipt'); }

  x.date = isoDate(x.date);
  const subtotal = num(x.subtotal), vat = num(x.vat_amount), total = num(x.total);
  const items = Array.isArray(x.items) ? x.items : [];
  const missing = [['subtotal', subtotal], ['VAT', vat], ['total', total]].filter(([, v]) => v === null || Number.isNaN(v)).map(([k]) => k);
  if (missing.length) issues.push(`couldn't read: ${missing.join(', ')}. A person needs to check it`);

  let correctVat = null;
  if (subtotal !== null && !Number.isNaN(subtotal)) {
    correctVat = r3(subtotal * cfg.vat_rate);
    if (vat === 0 && correctVat > 0) issues.push(`no VAT on the receipt. ${cfg.vat_rate * 100}% of ${f3(subtotal)} is ${f3(correctVat)}`);
    else if (vat !== null && Math.abs(vat - correctVat) > cfg.tolerance) issues.push(`VAT written ${f3(vat)}, correct is ${f3(correctVat)} (${cfg.vat_rate * 100}% of ${f3(subtotal)})`);
    if (vat !== null && total !== null && Math.abs(subtotal + vat - total) > cfg.tolerance) issues.push(`total written ${f3(total)}, but ${f3(subtotal)} + ${f3(vat)} = ${f3(r3(subtotal + vat))}`);
    const itemsSum = r3(items.reduce((s, it) => s + (num(it.amount) || 0), 0));
    if (items.length && Math.abs(itemsSum - subtotal) > cfg.tolerance) issues.push(`items add up to ${f3(itemsSum)}, subtotal says ${f3(subtotal)}`);
  }

  const taxId = String(x.tax_id ?? '').trim();
  if (!taxId) issues.push('no vendor tax number');
  else if (!TAXID.test(taxId)) issues.push(`tax number «${taxId}» doesn't match the format (${cfg.tax_id_pattern})`);

  // Duplicate: same vendor, same date, same total. Checked against the sheet and this batch.
  const dupKey = total !== null && x.date ? `${normVendor(x.vendor)}|${x.date}|${f3(total)}` : '';
  if (dupKey && seen.has(dupKey)) issues.push('duplicate: this receipt was already submitted');
  if (dupKey) seen.add(dupKey);

  return { json: {
    received_at: now, file: src.file, source: src.source, from: src.from,
    vendor: x.vendor || '', tax_id: taxId, invoice_no: x.invoice_no || '', date: x.date || '',
    subtotal: f3(subtotal), vat: f3(vat), total: f3(total), correct_vat: f3(correctVat), currency: x.currency || cfg.currency,
    handwritten: x.handwritten ? 'yes' : '', status: issues.length ? '⚠️' : '✅', issues: issues.join(' · '), dup_key: dupKey,
    _thread_id: src.thread_id || '', _message_id: src.message_id || '',
  } };
});
