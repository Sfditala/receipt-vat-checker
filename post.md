# LinkedIn post: Day 4

Images, in this order: `assets/receipts-grid.png` · the reply email for one receipt · `assets/report.png`
Before posting: replace `[X]/25` with the score from `score.md`.

---

## العربي

تحدي 7 أيام · 7 مشاريع | اليوم 4 · محاسبة

فاتورة مشتريات مكتوب فيها الضريبة 18 دينار. الصح 15.600.
المحاسب بيكتشف هالغلط آخر الشهر، لما يكون صعب يرجع للمورّد.

بنيت نظام على n8n بيمسكه بنفس اليوم:
1. الموظف بيصوّر الفاتورة وبيبعتها بالإيميل
2. الذكاء الاصطناعي بينقل الأرقام عن الصورة زي ما هي مكتوبة، وممنوع يحسب أو يصلّح أي إشي
3. الكود بيحسب: هل الضريبة 16% من المبلغ؟ هل المجموع صح؟ هل الرقم الضريبي بصيغته الصحيحة؟ وهل الفاتورة انبعتت قبل؟
4. بيسجّلها بشيت، وبيرد على الموظف بالنتيجة
5. وأول كل شهر، المحاسب بيوصله PDF، والفواتير اللي بدها تصليح بأوله

ليش الموديل ممنوع يحسب؟ لأنو لو شاف ضريبة غلط وصلّحها "بلطف"، الغلط بيختفي قبل ما حدا يشوفه.

التوثيق اليوم كان بالاختبارات بدل الوصف. عملت 20 فاتورة بعرف جوابها مسبقاً، وزرعت فيها أخطاء: 4 ضريبة غلط، 2 رقم ضريبي غلط، 2 مكررة، وفاتورة مكتوبة بخط اليد بالأرقام الهندية.
النتيجة: 20 من 20 قرار صح، و60 من 60 رقم انقرأ صح بالفلس.

بس الفواتير مولّدة، 6 منها معمول إلها شكل صورة جوال. الفواتير الحقيقية أصعب، فالرقم هاد مش وعد.

علامة طريقة التوثيق: [X]/25

الكود وتقرير الاختبار كامل:
github.com/Sfditala/receipt-vat-checker

#7أيام_7مشاريع #n8n #AI #محاسبة #أتمتة

---

## English

7 Days · 7 Projects challenge | Day 4 · Accounting

A purchase receipt says the VAT is 18.000. The right figure is 15.600.
The accountant finds this at the end of the month, when the vendor is hard to reach.

I built an n8n workflow that catches it the same day:
1. An employee photographs the receipt and emails it
2. AI copies the numbers off the photo exactly as written. It is not allowed to calculate or correct anything
3. Code does the maths: is the VAT 16% of the subtotal? Does the total add up? Is the tax number in the right format? Was this receipt already submitted?
4. It logs the receipt in a sheet and replies to the employee
5. On the 1st of the month, the accountant gets a PDF with the receipts that need fixing at the top

Why can't the model calculate? If it spotted a wrong VAT line and quietly fixed it, the mistake would disappear before anyone saw it.

Today's documentation was tests instead of descriptions. 20 receipts with known answers and planted mistakes: 4 VAT errors, 2 bad tax numbers, 2 duplicates, and one handwritten in Arabic-Indic digits.
Result: 20/20 decisions right, 60/60 amounts read exactly, to the fils.

The receipts are generated, 6 of them made to look like phone photos. Real ones are harder, so that number is not a promise.

Documentation method score: [X]/25

Code and the full test report:
github.com/Sfditala/receipt-vat-checker

#7Days7Projects #n8n #AI #Accounting #Automation
