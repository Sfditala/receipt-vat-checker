// LinkedIn carousel for Day 4, in Eng.Tala Al Safadi's brand (Night Bento + Crimson Stage CTA).
// 5 slides, 1080×1350, rendered at 2× → assets/post/day4-*.png and assets/post/day4-carousel.pdf
//   node dev/make-post-images.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const MIME = { png: 'image/png', jpg: 'image/jpeg', ttf: 'font/ttf' };
// Embedded as data URIs: a page set with setContent can't read file:// URLs
const data = (p) => `data:${MIME[p.split('.').pop()]};base64,${readFileSync(join(root, p)).toString('base64')}`;
const font = (family, file, extra = '') => `@font-face{font-family:'${family}';src:url(${data('dev/fonts/' + file)});${extra}}`;
const TOTAL = 5;

const CSS = `
${font('Manrope', 'Manrope.ttf', 'font-weight:200 800')}
${font('Playfair', 'PlayfairItalic.ttf', 'font-style:italic;font-weight:400 900')}
${font('VT323', 'VT323.ttf')}
${font('JetBrains', 'JetBrainsMono.ttf', 'font-weight:100 800')}
${font('Plex Arabic', 'PlexArabic-400.ttf', 'font-weight:400')}
${font('Plex Arabic', 'PlexArabic-600.ttf', 'font-weight:600')}
${font('Plex Arabic', 'PlexArabic-700.ttf', 'font-weight:700')}
:root{--night:#0B0A0D;--ink:#121014;--card:#17141B;--line:#2A232B;--white:#F7F3F1;--paper:#FFFDFB;
  --wine:#3F0711;--deep:#7E0C20;--crimson:#B3122E;--red:#E0314F;--pink:#FF6D86;--muted:#8F878D;--green:#3DDC97;--amber:#FFB547}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:Manrope,sans-serif;color:var(--white);background:var(--night)}
.bg{position:absolute;inset:0;background:radial-gradient(900px 700px at 100% 0%,rgba(126,12,32,.35),transparent 70%),var(--night)}
.bg:after{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(247,243,241,.06) 1.4px,transparent 1.5px);background-size:32px 32px}
.stage{position:absolute;inset:0;background:linear-gradient(160deg,#3F0711 0%,#7E0C20 100%)}
.stage:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.025) 0 22px,transparent 22px 44px)}
.wrap{position:absolute;inset:72px 72px 150px;display:flex;flex-direction:column}
.tag{font-family:VT323;font-size:40px;letter-spacing:.04em;text-transform:uppercase;color:var(--muted)}
.tag .p{color:var(--pink)}
.chip{display:inline-block;font-family:VT323;font-size:32px;letter-spacing:.04em;padding:2px 14px;border:1.5px solid var(--line);border-radius:10px;color:var(--muted);background:var(--card)}
h1{font-weight:800;letter-spacing:-.035em;line-height:.98;color:var(--white)}
h1 i{font-family:Playfair;font-style:italic;font-weight:600;color:var(--pink);letter-spacing:-.01em;font-size:1.05em}
.ar{font-family:'Plex Arabic';direction:rtl;text-align:right;opacity:.85;line-height:1.6}
.card{background:var(--card);border:1.5px solid var(--line);border-radius:28px;padding:36px 40px}
.card.hi{border-top:4px solid var(--red)}
.ct{font-weight:700;font-size:36px;letter-spacing:-.02em}
.cx{font-weight:500;font-size:28px;line-height:1.4;color:#d9d2d0}
.mono{font-family:JetBrains;font-size:25px;line-height:1.6}
.k{color:var(--pink)}.c{color:var(--muted)}
.foot{position:absolute;left:72px;right:72px;bottom:48px}
.bar{position:relative;height:2px;background:rgba(143,135,141,.45);margin-bottom:18px}
.bar span{position:absolute;left:0;top:0;height:2px;background:var(--red)}
.bar b{position:absolute;top:-5px;width:12px;height:12px;border-radius:50%;background:var(--red);box-shadow:0 0 12px var(--red)}
.fr{display:flex;justify-content:space-between;font-family:VT323;font-size:30px;color:var(--muted)}
`;
const foot = (n) => { const pct = (n / TOTAL) * 100;
  return `<div class="foot"><div class="bar"><span style="width:${pct}%"></span><b style="left:calc(${pct}% - 6px)"></b></div>
  <div class="fr"><span>// Eng.Tala Al Safadi</span><span>${String(n).padStart(2, '0')}/${String(TOTAL).padStart(2, '0')}</span></div></div>`; };

const slides = [
  // 01 · Hook: the receipt and the reply that catches it
  `<div class="bg"></div><div class="wrap">
    <div style="display:flex;justify-content:space-between;align-items:center"><div class="tag"><span class="p">&gt;</span> DAY 04 · RECEIPT CHECKER</div><span class="chip">DEMO · SAMPLE DATA</span></div>
    <h1 style="font-size:104px;margin-top:40px">The VAT said 18.000.<br>It should be <i>15.600</i>.</h1>
    <div style="position:relative;margin-top:56px">
      <img src="${data('data/receipts/r03.jpg')}" style="width:100%;height:520px;object-fit:cover;border-radius:28px;border:1.5px solid var(--line);display:block">
      <div class="card hi" style="position:absolute;right:-12px;bottom:-56px;width:700px;padding:28px 34px;box-shadow:0 24px 60px rgba(0,0,0,.55)">
        <div style="font-family:VT323;font-size:32px;color:var(--amber)">⚠ REPLY TO THE EMPLOYEE · SECONDS LATER</div>
        <div class="mono" style="margin-top:6px">VAT written <span class="k">18.000</span>, correct is <span style="color:var(--green)">15.600</span><br><span class="c">(16% of 97.500)</span></div>
      </div>
    </div></div>${foot(1)}`,

  // 02 · The rule
  `<div class="bg"></div><div class="wrap">
    <div class="tag"><span class="p">&gt;</span> THE ONE RULE</div>
    <h1 style="font-size:84px;margin-top:32px;line-height:1.02;letter-spacing:-.03em">The model copies.<br>The code <i>calculates</i>.</h1>
    <div style="display:grid;grid-template-columns:5fr 7fr;gap:24px;margin-top:56px">
      <div class="card"><div class="ct">Read receipt (AI)</div><div class="cx" style="margin-top:14px">Copies every number exactly as written. Never calculates. Never fixes, even when it looks wrong.</div></div>
      <div class="card hi"><div class="ct">Check receipts (code)</div>
        <div class="mono" style="margin-top:16px"><span class="k">vat</span> == subtotal × <span class="k">0.16</span><br><span class="k">total</span> == subtotal + vat<br><span class="k">tax_id</span> =~ /^\\d{9}$/<br><span class="k">seen</span>(vendor, date, total)?</div></div>
    </div>
    <div class="card" style="margin-top:24px;padding:30px 40px"><div class="cx">If the model fixed a wrong VAT line, the mistake would vanish before anyone saw it.</div>
      <div class="ar" style="font-size:27px;margin-top:10px">لو الموديل صلّح الضريبة "بلطف"، الغلط بيختفي قبل ما حدا يشوفه.</div></div>
  </div>${foot(2)}`,

  // 03 · Proof: the test
  `<div class="bg"></div><div class="wrap">
    <div class="tag"><span class="p">&gt;</span> DOCUMENTED BY TESTS</div>
    <h1 style="font-size:76px;margin-top:32px;line-height:1.02;letter-spacing:-.03em">20 receipts. 8 planted <i>mistakes</i>.</h1>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:44px">
      <div class="card hi" style="padding:28px 36px"><div style="font-weight:800;font-size:120px;line-height:1;letter-spacing:-.04em">20<span style="color:var(--muted)">/20</span></div><div class="cx">decisions right</div></div>
      <div class="card" style="padding:28px 36px"><div style="font-weight:800;font-size:120px;line-height:1;letter-spacing:-.04em">60<span style="color:var(--muted)">/60</span></div><div class="cx">amounts read to the fils</div></div>
    </div>
    <img src="${data('assets/receipts-grid.png')}" style="width:100%;height:430px;object-fit:cover;object-position:0 4%;border-radius:24px;border:1.5px solid var(--line);margin-top:24px">
    <div class="cx" style="font-size:24px;color:var(--muted);margin-top:16px">Incl. one handwritten in Arabic-Indic digits and 6 phone photos. Generated receipts: real ones are harder.</div>
  </div>${foot(3)}`,

  // 04 · What the accountant gets
  `<div class="bg"></div><div class="wrap">
    <div class="tag"><span class="p">&gt;</span> 1ST OF THE MONTH</div>
    <h1 style="font-size:76px;margin-top:32px;line-height:1.02;letter-spacing:-.03em">One PDF. What needs <i>fixing</i> first.</h1>
    <div style="margin-top:44px;border-radius:24px;overflow:hidden;border:1.5px solid var(--line);background:var(--card)">
      <div style="display:flex;align-items:center;gap:10px;padding:16px 22px;border-bottom:1.5px solid var(--line)">
        <span style="width:14px;height:14px;border-radius:50%;background:var(--red)"></span><span style="width:14px;height:14px;border-radius:50%;background:var(--amber)"></span><span style="width:14px;height:14px;border-radius:50%;background:var(--green)"></span>
        <span style="font-family:JetBrains;font-size:22px;color:var(--muted);margin-left:12px">receipts-2026-11.pdf</span></div>
      <div style="background:#fff;height:740px;overflow:hidden"><img src="${data('assets/report-page.png')}" style="width:100%;display:block"></div>
    </div>
  </div>${foot(4)}`,

  // 05 · CTA (Crimson Stage)
  `<div class="stage"></div><div class="wrap" style="justify-content:center">
    <div class="tag" style="color:#F7F3F1;opacity:.75"><span style="color:#fff">&gt;</span> AUTOMATION · ACCOUNTING</div>
    <h1 style="font-size:96px;margin-top:36px">Receipts piling up<br>until month <i style="color:#fff">end</i>?</h1>
    <div class="card" style="margin-top:56px;background:var(--white);border:none;color:var(--ink)">
      <div class="ct" style="color:var(--ink)">I build checks like this for your process.</div>
      <div class="cx" style="color:#5E575D;margin-top:10px">Free audit: what to automate first.</div>
      <div style="margin-top:28px;display:flex;align-items:center;gap:20px">
        <span style="font-family:VT323;font-size:56px;color:var(--ink);background:#fff;border:3px solid var(--ink);border-bottom-width:10px;border-radius:14px;padding:0 26px">[ AUDIT ]</span>
        <span class="cx" style="color:#5E575D">send me the word</span></div>
    </div>
    <div class="ar" style="font-size:30px;margin-top:40px;color:#F7F3F1">ابعتلي كلمة AUDIT، وبنشوف شو الإشي اللي بيستاهل يتأتمت أول بشغلك.</div>
  </div>${foot(5)}`,
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
for (const [i, html] of slides.entries()) {
  await page.setContent(`<!doctype html><html><head><meta charset="utf8"><style>${CSS}</style></head><body>${html}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  await page.screenshot({ path: join(root, 'assets', 'post', `day4-${i + 1}.png`) });
}
// LinkedIn carousels upload as a PDF document
const pdfPage = await browser.newPage();
await pdfPage.setContent(`<!doctype html><html><head><meta charset="utf8"><style>@page{size:1080px 1350px;margin:0}body{margin:0}img{display:block;width:1080px;height:1350px;page-break-after:always}</style></head><body>${slides.map((_, i) => `<img src="${data(`assets/post/day4-${i + 1}.png`)}">`).join('')}</body></html>`);
await pdfPage.pdf({ path: join(root, 'assets', 'post', 'day4-carousel.pdf'), width: '1080px', height: '1350px', printBackground: true });
await browser.close();
console.log(`${slides.length} slides + PDF → assets/post/`);
