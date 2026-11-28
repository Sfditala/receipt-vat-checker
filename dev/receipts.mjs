// The 20 demo receipts and what is planted in each one.
// Fictional vendors in Jordan: GST 16%, prices in JOD with 3 decimals (fils).
// Tax number rule used by the checker: exactly 9 digits.
//
// Planted: 4 VAT errors (r03 r06 r10 r14) · 2 duplicates (r08 = r02, r16 = r11)
//          2 bad tax numbers (r05 r12) · 1 handwritten (r15) · 11 clean.

const r3 = (n) => Math.round(n * 1000) / 1000;
const line = (name, qty, price) => ({ name, qty, price, amount: r3(qty * price) });
const sum = (items) => r3(items.reduce((s, i) => s + i.amount, 0));

// style: thermal | invoice | english | handwritten ; photo: false or a photo preset
function receipt(id, o) {
  const subtotal = o.subtotal ?? sum(o.items);
  const correctVat = r3(subtotal * 0.16);
  const vat = o.vat ?? correctVat;
  const total = o.total ?? r3(subtotal + vat);
  return { id, file: `${id}.jpg`, style: 'thermal', photo: false, planted: 'clean', expected: 'ok', ...o, subtotal, vat, total, correct_vat: correctVat };
}

export const RECEIPTS = [
  receipt('r01', { vendor: 'مكتبة القلم', tax_id: '104552871', date: '2026-11-02', no: '7731',
    items: [line('ورق تصوير A4 (رزمة)', 5, 3.250), line('أقلام حبر أزرق (علبة)', 2, 2.400), line('دبّاسة مكتبية', 1, 4.750)] }),
  receipt('r02', { vendor: 'محطة الريم للمحروقات', tax_id: '200118463', date: '2026-11-03', no: '55120', style: 'thermal',
    items: [line('بنزين أوكتان 90 (لتر)', 40, 0.825)] }),
  receipt('r03', { vendor: 'مطبعة النور', tax_id: '118920334', date: '2026-11-04', no: '2209', style: 'invoice', photo: 'desk',
    items: [line('كروت شخصية (500)', 3, 18.500), line('بروشور A5 (100)', 1, 42.000)],
    vat: 18.000, planted: 'vat_wrong', expected: 'flag:vat', note: 'VAT written 18.000, correct 15.600' }),
  receipt('r04', { vendor: 'سوبرماركت الهدى', tax_id: '301447629', date: '2026-11-05', no: '90412',
    items: [line('قهوة عربية 500غ', 2, 6.500), line('سكر 2كغ', 1, 1.450), line('مياه معدنية (كرتونة)', 3, 2.250), line('كاسات ورق (100)', 2, 1.600)] }),
  receipt('r05', { vendor: 'شركة الأفق للاتصالات', tax_id: '20093315', date: '2026-11-06', no: 'INV-3381', style: 'invoice',
    items: [line('اشتراك إنترنت شهري', 1, 35.000), line('خط بيانات إضافي', 2, 7.500)],
    planted: 'tax_id_wrong', expected: 'flag:tax_id', note: 'tax number has 8 digits' }),
  receipt('r06', { vendor: 'مطعم سفرة', tax_id: '115603928', date: '2026-11-07', no: '4471',
    items: [line('غداء عمل (شخص)', 6, 7.500), line('عصير طبيعي', 6, 1.750)],
    vat: 8.325, planted: 'vat_wrong', expected: 'flag:vat', note: 'VAT at 15% (8.325), correct 16% is 8.880' }),
  receipt('r07', { vendor: 'تك بوينت للإلكترونيات', tax_id: '209847110', date: '2026-11-09', no: '6610', style: 'invoice', photo: 'table',
    items: [line('ماوس لاسلكي', 2, 8.900), line('كيبورد', 1, 14.500), line('كيبل HDMI 2م', 3, 3.200)] }),
  receipt('r08', { dup_of: 'r02', vendor: 'محطة الريم للمحروقات', tax_id: '200118463', date: '2026-11-03', no: '55120', style: 'thermal', photo: 'hand',
    items: [line('بنزين أوكتان 90 (لتر)', 40, 0.825)],
    planted: 'duplicate', expected: 'flag:duplicate', note: 'same receipt as r02, photographed again' }),
  receipt('r09', { vendor: 'صيدلية الشفاء', tax_id: '114230867', date: '2026-11-10', no: '1290',
    items: [line('علبة إسعافات أولية', 1, 12.000), line('معقم يدين 500مل', 4, 2.250)] }),
  receipt('r10', { vendor: 'مكتبة القلم', tax_id: '104552871', date: '2026-11-12', no: '7802',
    items: [line('حبر طابعة أسود', 2, 16.500), line('ملفات بلاستيك (10)', 3, 1.900)],
    total: 50.000, planted: 'vat_wrong', expected: 'flag:total', note: 'subtotal + VAT = 44.892, receipt says 50.000' }),
  receipt('r11', { vendor: 'كهرباء عمّان', tax_id: '100200300', date: '2026-11-13', no: 'B-118274', style: 'invoice',
    items: [line('استهلاك كهرباء (ك.و.س)', 620, 0.120), line('رسوم ثابتة', 1, 4.000)] }),
  receipt('r12', { vendor: 'Office Hub', tax_id: 'TX-4471029', date: '2026-11-14', no: 'OH-5512', style: 'english',
    items: [line('Office chair', 1, 64.000), line('Desk lamp', 2, 11.500)],
    planted: 'tax_id_wrong', expected: 'flag:tax_id', note: 'tax number has letters (TX-4471029)' }),
  receipt('r13', { vendor: 'كافيه البن', tax_id: '311908452', date: '2026-11-16', no: '3305',
    items: [line('قهوة مختصة (كيلو)', 2, 14.000), line('حليب (لتر)', 6, 0.950)] }),
  receipt('r14', { vendor: 'محل النجمة للأدوات', tax_id: '207731164', date: '2026-11-17', no: '881',
    items: [line('شريط لاصق', 4, 1.250), line('مقصّ', 2, 2.750), line('دبابيس (علبة)', 5, 0.600)],
    vat: 0, planted: 'vat_wrong', expected: 'flag:vat', note: 'no VAT on taxable goods (should be 2.160)' }),
  receipt('r15', { vendor: 'ورشة أبو سامي للصيانة', tax_id: '219004517', date: '2026-11-18', no: '57', style: 'handwritten', photo: 'desk',
    items: [line('صيانة مكيف', 1, 25.000), line('غاز فريون', 1, 15.000)],
    planted: 'handwritten', expected: 'ok', note: 'handwritten, values are correct' }),
  receipt('r16', { dup_of: 'r11', vendor: 'كهرباء عمّان', tax_id: '100200300', date: '2026-11-13', no: 'B-118274', style: 'invoice', photo: 'table',
    items: [line('استهلاك كهرباء (ك.و.س)', 620, 0.120), line('رسوم ثابتة', 1, 4.000)],
    planted: 'duplicate', expected: 'flag:duplicate', note: 'same bill as r11, sent again' }),
  receipt('r17', { vendor: 'Print Express', tax_id: '226519083', date: '2026-11-20', no: 'PE-2071', style: 'english',
    items: [line('Roll-up banner', 1, 38.000), line('Flyers A5 (250)', 2, 21.000)] }),
  receipt('r18', { vendor: 'سوبرماركت الهدى', tax_id: '301447629', date: '2026-11-22', no: '91877',
    items: [line('شاي (علبة)', 3, 2.750), line('بسكويت (كرتونة)', 1, 9.500), line('مناديل (6)', 2, 3.200)] }),
  receipt('r19', { vendor: 'تكسي الرواد', tax_id: '230417765', date: '2026-11-24', no: '1043', photo: 'crumpled',
    items: [line('توصيل مطار (رحلة)', 1, 22.000)] }),
  receipt('r20', { vendor: 'مطبعة النور', tax_id: '118920334', date: '2026-11-26', no: '2297', style: 'invoice',
    items: [line('ختم شركة', 1, 15.000), line('دفتر فواتير', 4, 6.500)] }),
];
