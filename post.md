# LinkedIn post: Day 4

Carousel: upload `assets/post/day4-carousel.pdf` as a document (5 slides). Title for the document: **The model copies. The code calculates.**
Images one by one, if needed: `assets/post/day4-1.png` … `day4-5.png`.

---

## LinkedIn (English, with an Arabic line, per the brand guide)

A receipt says the VAT is 18.000. It should be 15.600.
Most accountants find that at the end of the month, when the vendor is hard to reach.

For Day 4 of my 7 Days · 7 Projects challenge, I built a receipt checker in n8n (demo, sample data). An employee emails a photo of a purchase receipt. Seconds later they get a reply: passed, or what's wrong and why. On the 1st of the month the accountant gets one PDF, with the receipts that need fixing at the top.

Four decisions:

1. The model copies, the code calculates. The AI reads each number exactly as printed and is not allowed to fix anything. If it quietly corrected a wrong VAT line, the mistake would disappear before anyone saw it.

2. Every check is plain code. VAT is 16% of the subtotal, the total adds up, the tax number has 9 digits, and the same vendor, date and total weren't submitted before. The rate and the format are settings, so Saudi Arabia's 15% is one change.

3. Nothing is rejected. Every receipt is logged in a sheet. A flag means "check with the vendor", and flagged receipts stay out of the month's VAT total.

4. Documented by tests, not descriptions. 20 receipts with known answers and 8 planted mistakes, including one handwritten in Arabic-Indic digits and 6 phone photos. Result: 20/20 decisions right, 60/60 amounts read to the fils. The receipts are generated, so real ones will be harder.

The lesson: let the model read, never let it correct. A helpful fix is a hidden error.

بيقرأ صورة الفاتورة، والكود بيفحص الضريبة والمجموع والرقم الضريبي والتكرار، قبل ما توصل للمحاسب.

If you handle purchase receipts every month and want a check like this, send me a message with the word AUDIT.

Code and full test report: github.com/Sfditala/receipt-vat-checker

#n8n #Automation #AIforBusiness #Accounting

---

## العربي (نسخة كاملة، إذا بدك تنزليه بالعربي)

فاتورة مكتوب فيها الضريبة 18 دينار. الصح 15.600.
أغلب المحاسبين بيكتشفوا هيك غلط آخر الشهر، لما يكون صعب يرجعوا للمورّد.

باليوم الرابع من تحدي 7 أيام · 7 مشاريع، بنيت نظام على n8n بيفحص فواتير المشتريات (تجريبي، ببيانات وهمية). الموظف بيبعت صورة الفاتورة بالإيميل، وبعد ثواني بيوصله رد: سليمة، أو شو الغلط وليش. وأول كل شهر، المحاسب بيوصله PDF، والفواتير اللي بدها تصليح بأوله.

أربع قرارات:

1. الموديل بينقل، والكود بيحسب. الذكاء الاصطناعي بينقل كل رقم زي ما هو مكتوب، وممنوع يصلّح أي إشي. لو صلّح ضريبة غلط "بلطف"، الغلط بيختفي قبل ما حدا يشوفه.

2. كل فحص هو كود عادي: الضريبة 16% من المبلغ، المجموع صح، الرقم الضريبي 9 أرقام، ونفس المورّد والتاريخ والمجموع ما انبعتوا قبل. النسبة والصيغة إعدادات، فالسعودية (15%) تغيير واحد.

3. ولا فاتورة بتنرفض. كل وحدة بتنسجّل بالشيت، والتنبيه معناه "راجع المورّد". والفواتير المنبّه عليها ما بتدخل بمجموع ضريبة الشهر.

4. التوثيق بالاختبارات مش بالوصف. 20 فاتورة بعرف جوابها، وفيها 8 أخطاء مزروعة، منها وحدة بخط اليد بالأرقام الهندية و6 مصوّرة بالجوال. النتيجة: 20 من 20 قرار صح، و60 من 60 رقم انقرأ صح بالفلس. بس الفواتير مولّدة، فالحقيقية رح تكون أصعب.

الدرس: خلي الموديل يقرأ، بس لا تخليه يصلّح. التصليح "المفيد" هو غلط مخفي.

إذا عندك فواتير مشتريات كل شهر وبدك فحص زي هاد، ابعتلي كلمة AUDIT.

الكود وتقرير الاختبار كامل: github.com/Sfditala/receipt-vat-checker

#n8n #أتمتة #AIforBusiness #محاسبة

---

## Alt text
1. A photographed receipt from a print shop. A reply card says: VAT written 18.000, correct is 15.600 (16% of 97.500). Demo, sample data.
2. "The model copies. The code calculates." Two cards: the AI reads the receipt without calculating; code checks VAT, total, tax number format and duplicates.
3. "20 receipts. 8 planted mistakes." 20/20 decisions right, 60/60 amounts read exactly, above a grid of the demo receipts marked passed or flagged.
4. The monthly PDF for the accountant: 20 receipts, 12 passed, 8 need attention, each with its reason.
5. "Receipts piling up until month end?" A card offering a free audit, with the word AUDIT as a keyboard key.
