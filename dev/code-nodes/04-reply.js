// Live only: one reply per email, listing every receipt that was in it.
const rows = $('Check receipts').all().map((r) => r.json).filter((r) => r.source === 'email' && r._message_id);
const esc = (s) => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const byMsg = {};
for (const r of rows) (byMsg[r._message_id] ??= []).push(r);
return Object.entries(byMsg).map(([messageId, list]) => {
  const bad = list.filter((r) => r.status === '⚠️');
  const lines = list.map((r) => r.status === '✅'
    ? `<li>✅ <b>${esc(r.vendor)}</b> · ${esc(r.date)} · ${esc(r.total)} ${esc(r.currency)}: all checks passed.</li>`
    : `<li>⚠️ <b>${esc(r.vendor || r.file)}</b> · ${esc(r.date)} · ${esc(r.total)} ${esc(r.currency)}<br>${esc(r.issues).split(' · ').join('<br>')}</li>`).join('');
  const html = `<div dir="auto" style="font-family:Tahoma,Arial,sans-serif;font-size:15px;line-height:1.7;color:#1f2937">
<p>${bad.length ? `${bad.length} of ${list.length} receipt(s) need attention. Please check with the vendor before it goes to accounts.` : `Received. ${list.length} receipt(s), all checks passed.`}</p>
<ul style="padding-inline-start:18px">${lines}</ul>
<p style="color:#6b7280;font-size:13px">Checked automatically: VAT rate, totals, tax number format and duplicates. Logged in the receipts sheet.</p></div>`;
  return { json: { messageId, html } };
});
