// Renders the 20 demo receipts to data/receipts/*.png (clean scans), then dev/photo.py turns
// the ones marked `photo` into phone-photo JPGs. Also writes data/receipts/truth.json.
//   node dev/make-receipts.mjs && python3 dev/photo.py
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { RECEIPTS } from './receipts.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'); // pre-installed globally

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'data', 'receipts');
mkdirSync(out, { recursive: true });
const font = (f) => pathToFileURL(join(here, 'fonts', f)).href;
const f3 = (n) => Number(n).toFixed(3);
const ar = (d) => d.split('-').reverse().join('/');

const FONTS = `
@font-face{font-family:Cairo;src:url(${font('Cairo.ttf')})}
@font-face{font-family:Naskh;src:url(${font('NotoNaskh.ttf')})}
@font-face{font-family:Ruqaa;src:url(${font('ArefRuqaa.ttf')})}`;

function thermal(r) {
  return `<div class="t">
  <div class="c b big">${r.vendor}</div>
  <div class="c">الرقم الضريبي: ${r.tax_id}</div>
  <div class="c">عمّان · هاتف 06-5${r.tax_id.slice(-6)}</div>
  <div class="dash"></div>
  <div class="row"><span>فاتورة رقم: ${r.no}</span><span>${ar(r.date)}</span></div>
  <div class="dash"></div>
  ${r.items.map((i) => `<div>${i.name}</div><div class="row s"><span>${i.qty} × ${f3(i.price)}</span><span>${f3(i.amount)}</span></div>`).join('')}
  <div class="dash"></div>
  <div class="row"><span>المجموع قبل الضريبة</span><span>${f3(r.subtotal)}</span></div>
  <div class="row"><span>ضريبة المبيعات 16%</span><span>${f3(r.vat)}</span></div>
  <div class="row b big"><span>الإجمالي (د.أ)</span><span>${f3(r.total)}</span></div>
  <div class="dash"></div>
  <div class="c s">شكراً لزيارتكم</div></div>`;
}
function invoice(r) {
  return `<div class="inv">
  <div class="head"><div><div class="b big">${r.vendor}</div><div>عمّان، الأردن</div><div>الرقم الضريبي: ${r.tax_id}</div></div>
  <div class="box"><div class="b">فاتورة ضريبية</div><div>رقم: ${r.no}</div><div>التاريخ: ${ar(r.date)}</div></div></div>
  <table><tr><th>البيان</th><th>الكمية</th><th>السعر</th><th>المبلغ</th></tr>
  ${r.items.map((i) => `<tr><td>${i.name}</td><td>${i.qty}</td><td>${f3(i.price)}</td><td>${f3(i.amount)}</td></tr>`).join('')}</table>
  <div class="tot"><div class="row"><span>المجموع قبل الضريبة</span><span>${f3(r.subtotal)}</span></div>
  <div class="row"><span>ضريبة المبيعات العامة (16%)</span><span>${f3(r.vat)}</span></div>
  <div class="row b big"><span>المجموع الكلي (دينار)</span><span>${f3(r.total)}</span></div></div>
  <div class="foot">المبالغ بالدينار الأردني</div></div>`;
}
function english(r) {
  return `<div class="inv en" dir="ltr">
  <div class="head"><div><div class="b big">${r.vendor}</div><div>Amman, Jordan</div><div>Tax No: ${r.tax_id}</div></div>
  <div class="box"><div class="b">TAX INVOICE</div><div>No: ${r.no}</div><div>Date: ${r.date}</div></div></div>
  <table><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr>
  ${r.items.map((i) => `<tr><td>${i.name}</td><td>${i.qty}</td><td>${f3(i.price)}</td><td>${f3(i.amount)}</td></tr>`).join('')}</table>
  <div class="tot"><div class="row"><span>Subtotal</span><span>${f3(r.subtotal)}</span></div>
  <div class="row"><span>GST 16%</span><span>${f3(r.vat)}</span></div>
  <div class="row b big"><span>Total (JOD)</span><span>${f3(r.total)}</span></div></div>
  <div class="foot">Thank you for your business</div></div>`;
}
const hind = (s) => String(s).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
function handwritten(r) {
  return `<div class="hw">
  <div class="printed"><div class="b">${r.vendor}</div><div>الرقم الضريبي: ${r.tax_id}</div></div>
  <div class="ruled">
  <div class="row"><span>فاتورة نقدية رقم ${hind(r.no)}</span><span>التاريخ ${hind(ar(r.date))}</span></div>
  ${r.items.map((i) => `<div class="row"><span>${i.name}</span><span>${hind(f3(i.amount).replace(/\.000$/, ''))}</span></div>`).join('')}
  <div class="row"><span>المجموع</span><span>${hind(f3(r.subtotal).replace(/\.000$/, ''))}</span></div>
  <div class="row"><span>ضريبة ١٦٪</span><span>${hind(r.vat).replace('.', '٫')}</span></div>
  <div class="row big"><span>الإجمالي</span><span>${hind(r.total).replace('.', '٫')}</span></div>
  </div><div class="sig">التوقيع: ـــــــــــ</div></div>`;
}

const CSS = `${FONTS}
*{box-sizing:border-box}body{margin:0;background:#fff;direction:rtl;color:#1b1b1b}
.b{font-weight:700}.big{font-size:1.25em}.c{text-align:center}.s{font-size:.9em;color:#444}
.row{display:flex;justify-content:space-between;gap:12px}
.t{width:380px;padding:22px 20px;font-family:Cairo;font-size:16px;line-height:1.55;background:#fdfdfb}
.dash{border-top:2px dashed #999;margin:8px 0}
.inv{width:720px;padding:34px 38px;font-family:Naskh;font-size:18px;line-height:1.6;background:#fff}
.inv.en{font-family:Helvetica,Arial,sans-serif;direction:ltr}
.head{display:flex;justify-content:space-between;border-bottom:3px solid #234;padding-bottom:12px;margin-bottom:16px}
.box{border:2px solid #234;padding:8px 14px;border-radius:6px}
table{width:100%;border-collapse:collapse;margin:8px 0 16px}th,td{border:1px solid #bbb;padding:6px 10px;text-align:start}th{background:#eef1f5}
.tot{width:60%;margin-inline-start:auto}.foot{margin-top:18px;font-size:.85em;color:#666;text-align:center}
.hw{width:560px;padding:26px 30px;background:#fbf8ef;font-family:Ruqaa;font-size:26px;color:#1d2a6b}
.printed{font-family:Naskh;font-size:17px;color:#333;border-bottom:2px solid #c33;padding-bottom:8px;margin-bottom:8px}
.ruled .row{border-bottom:1px solid #b9c3dd;padding:4px 0}.sig{margin-top:14px;font-size:22px}`;

const RENDER = { thermal, invoice, english, handwritten };
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 2 });
for (const r of RECEIPTS) {
  await page.setContent(`<html><head><meta charset="utf8"><style>${CSS}</style></head><body><div id="r">${RENDER[r.style](r)}</div></body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await (await page.$('#r > div')).screenshot({ path: join(out, `${r.id}.png`) });
}
await browser.close();

// truth.json: what each receipt really says, and what the checker should conclude
const truth = RECEIPTS.map(({ id, file, vendor, tax_id, date, no, subtotal, vat, total, correct_vat, planted, expected, note, dup_of, style, photo }) =>
  ({ id, file, vendor, tax_id, date, invoice_no: no, subtotal, vat, total, correct_vat, planted, expected, note: note || '', dup_of: dup_of || '', style, photo: photo || '' }));
writeFileSync(join(out, 'truth.json'), JSON.stringify(truth, null, 2) + '\n');
console.log(`${RECEIPTS.length} receipts → data/receipts`);
