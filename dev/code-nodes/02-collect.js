// One item per receipt image, from an email (live) or from the demo ZIP.
// Each item keeps who sent it, so the reply goes back to the right person.
const out = [];
const IMG = /\.(jpe?g|png|webp|heic)$/i;
if ($('Receipt email').isExecuted) {
  for (const mail of $('Receipt email').all()) {
    const from = String(mail.json.from?.value?.[0]?.address || mail.json.from || '').trim();
    for (const [key, bin] of Object.entries(mail.binary || {})) {
      if (!String(bin.mimeType).startsWith('image/') && !IMG.test(bin.fileName || '')) continue;
      out.push({ json: { file: bin.fileName || key, source: 'email', from, subject: mail.json.subject || '',
        message_id: mail.json.id, thread_id: mail.json.threadId }, binary: { data: bin } });
    }
  }
} else {
  const z = $('Unzip demo receipts').first();
  for (const [, bin] of Object.entries(z.binary || {}).sort((a, b) => (a[1].fileName > b[1].fileName ? 1 : -1))) {
    if (!IMG.test(bin.fileName || '')) continue;
    out.push({ json: { file: bin.fileName, source: 'demo', from: '', subject: '' }, binary: { data: bin } });
  }
}
if (!out.length) throw new Error('No receipt image found');
return out;
