// LinkedIn carousel for Day 4: 4 slides, 1080×1350 (4:5), rendered at 2× → assets/post/*.png
//   node dev/make-post-images.mjs
// Identity: the same as the repo banners. Black with a dotted grid, white type, one accent colour per project.
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
// Everything is embedded as data URIs: a page set with setContent can't read file:// URLs
const MIME = { png: 'image/png', jpg: 'image/jpeg', ttf: 'font/ttf' };
const dataUri = (abs) => `data:${MIME[abs.split('.').pop()]};base64,${readFileSync(abs).toString('base64')}`;
const url = (p) => dataUri(join(root, p));
const A = '#fbbf24';
const reportImg = process.argv[2] || join(root, 'assets', 'report-page.png');

const CSS = `
@font-face{font-family:Cairo;src:url(${url('dev/fonts/Cairo.ttf')})}
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1350px;background:#0a0a0a;color:#f5f5f5;font-family:Cairo,sans-serif;direction:rtl;overflow:hidden;position:relative}
body:before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.08) 1.2px,transparent 1.3px);background-size:26px 26px}
.wrap{position:relative;height:100%;padding:72px 72px 0;display:flex;flex-direction:column}
.tag{font-size:26px;color:#a1a1a1;display:flex;gap:14px;align-items:center}.tag b{color:${A};font-weight:700}
h1{font-size:76px;line-height:1.15;font-weight:800;letter-spacing:-1px;margin-top:26px}
h1 em{font-style:normal;color:${A}}
p.lead{font-size:34px;line-height:1.55;color:#d4d4d4;margin-top:22px}
.foot{position:absolute;left:72px;right:72px;bottom:46px;display:flex;justify-content:space-between;font-size:24px;color:#8b8b8b;border-top:1px solid #262626;padding-top:22px}
.foot b{color:#f5f5f5}
.num{font-family:Cairo;direction:ltr;unicode-bidi:isolate}
.card{background:#161616;border:2px solid #2a2a2a;border-radius:22px}
`;
const foot = (n) => `<div class="foot"><span><b>تالا صفدي</b> · AI Engineer</span><span>تحدي 7 أيام · 7 مشاريع · <span class="num">${n}/4</span></span></div>`;

const slides = [
  // 1 · the hook
  `<div class="wrap">
    <div class="tag"><b>اليوم 4</b> · محاسبة</div>
    <h1>الضريبة مكتوبة <span class="num">18.000</span><br><em>والصح <span class="num">15.600</span></em></h1>
    <p class="lead">بدل ما المحاسب يكتشفها آخر الشهر، النظام بيمسكها بنفس اليوم اللي انبعتت فيه الفاتورة.</p>
    <div style="position:relative;margin-top:44px">
      <img src="${url('data/receipts/r03.jpg')}" style="width:100%;border-radius:22px;display:block">
      <div class="card" style="position:absolute;left:-14px;bottom:-40px;width:640px;padding:24px 30px;border-color:${A};box-shadow:0 20px 60px rgba(0,0,0,.6)">
        <div style="font-size:24px;color:${A};font-weight:700">⚠️ الرد على الموظف، خلال ثواني</div>
        <div style="font-size:27px;line-height:1.5;margin-top:6px;direction:ltr;text-align:left">VAT written <b>18.000</b>, correct is <b style="color:${A}">15.600</b> (16% of 97.500)</div>
      </div>
    </div>${foot(1)}</div>`,

  // 2 · the rule
  `<div class="wrap">
    <div class="tag"><b>القاعدة الوحيدة</b></div>
    <h1>الذكاء الاصطناعي<br>بينقل الأرقام.<br><em>الكود بيحسب.</em></h1>
    <div style="display:grid;gap:22px;margin-top:52px">
      <div class="card" style="padding:30px 34px"><div style="font-size:26px;color:#8b8b8b">الموديل</div>
        <div style="font-size:34px;line-height:1.5;margin-top:4px">بيقرأ الصورة وبينقل كل رقم زي ما هو مكتوب. ممنوع يحسب أو يصلّح، حتى لو شاف الرقم غلط.</div></div>
      <div class="card" style="padding:30px 34px;border-color:${A}"><div style="font-size:26px;color:${A}">الكود</div>
        <div style="font-size:34px;line-height:1.5;margin-top:4px">الضريبة <span class="num">16%</span>؟ المجموع صح؟ الرقم الضريبي <span class="num">9</span> أرقام؟ الفاتورة انبعتت قبل؟</div></div>
    </div>
    <p class="lead" style="margin-top:36px">لو الموديل صلّح الضريبة "بلطف"، الغلط بيختفي قبل ما حدا يشوفه.</p>${foot(2)}</div>`,

  // 3 · the test
  `<div class="wrap">
    <div class="tag"><b>التوثيق بالاختبارات</b></div>
    <h1 style="font-size:64px">20 فاتورة بعرف جوابها<br><em>وزرعت فيها 8 أخطاء</em></h1>
    <div style="display:flex;gap:18px;margin-top:30px">
      <div class="card" style="flex:1;padding:20px 24px"><div class="num" style="font-size:58px;font-weight:800;color:${A}">20/20</div><div style="font-size:24px;color:#a1a1a1">قرار صح</div></div>
      <div class="card" style="flex:1;padding:20px 24px"><div class="num" style="font-size:58px;font-weight:800;color:${A}">60/60</div><div style="font-size:24px;color:#a1a1a1">رقم انقرأ صح بالفلس</div></div>
    </div>
    <img src="${url('assets/receipts-grid.png')}" style="width:100%;margin-top:26px;border-radius:18px;border:2px solid #262626;height:580px;object-fit:cover;object-position:top">
    <p style="font-size:24px;color:#8b8b8b;margin-top:14px">فيهم فاتورة بخط اليد بالأرقام الهندية، و6 مصوّرة بالجوال. الفواتير مولّدة، فالرقم مش وعد على فواتير حقيقية.</p>${foot(3)}</div>`,

  // 4 · the report
  `<div class="wrap">
    <div class="tag"><b>أول كل شهر</b></div>
    <h1 style="font-size:64px">المحاسب بيوصله PDF<br><em>واللي بده تصليح بأوله</em></h1>
    <div style="margin-top:36px;background:#fff;border-radius:18px;padding:18px;height:820px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.6)">
      <img src="${dataUri(reportImg)}" style="width:100%;display:block">
    </div>${foot(4)}</div>`,
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
for (const [i, html] of slides.entries()) {
  await page.setContent(`<html><head><meta charset="utf8"><style>${CSS}</style></head><body>${html}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  await page.screenshot({ path: join(root, 'assets', 'post', `day4-${i + 1}.png`) });
}
await browser.close();
console.log(`${slides.length} slides → assets/post/`);
