<p align="center"><img src="assets/banner.svg" alt="VAT written 18.000. Correct: 15.600. Receipt photos read by AI, every number checked in code before it reaches the accountant." width="100%"></p>

> **Demo · fictional company, fictional receipts.** Day 4 of my *7 Days · 7 Projects* challenge.

An employee photographs a purchase receipt and emails it. Within seconds the system reads it, checks the VAT, the totals, the vendor's tax number and whether the receipt was already submitted, logs it in a sheet, and replies to the sender. On the 1st of each month the accountant gets one PDF with every receipt, and the ones that need fixing at the top.

Receipts pile up all month, and the accountant finds the mistakes at the end of it, when the vendor is hard to reach. A wrong VAT line is easy to catch the day it arrives.

## Documented by tests

This project's documentation is its test results. Instead of describing what the system does, it shows what it did with 20 receipts where I knew the right answer in advance.

<img src="assets/receipts-grid.png" alt="The 20 demo receipts as tiles. 12 marked PASSED in green, 8 marked FLAGGED in orange: 4 VAT errors, 2 bad tax numbers and 2 duplicates. Six of the receipts look like phone photos and one is handwritten." width="100%">

**Result of the real run: 20/20 decisions right. 60/60 amounts read to the fils.**

| What was planted | Receipts | What the system said | |
|---|---|---|---|
| VAT at the wrong amount | r03 | «VAT written 18.000, correct is 15.600 (16% of 97.500)» | ✅ |
| VAT at the Saudi rate (15%) | r06 | «VAT written 8.325, correct is 8.880» | ✅ |
| A total that doesn't add up | r10 | «total written 50.000, but 38.700 + 6.192 = 44.892» | ✅ |
| No VAT on taxable goods | r14 | «no VAT on the receipt. 16% of 13.500 is 2.160» | ✅ |
| Tax number too short / with letters | r05, r12 | «tax number «20093315» doesn't match the format» | ✅ |
| The same receipt sent twice, photographed again | r08, r16 | «duplicate: this receipt was already submitted» | ✅ |
| Handwritten, رقعة script, Arabic-Indic digits (٤٦٫٤) | r15 | Read exactly, passed | ✅ |
| 11 clean receipts, 4 of them phone photos | the rest | Passed, nothing flagged | ✅ |

Every receipt, with the expected and the actual answer: **[docs/test-report.md](docs/test-report.md)**.

The tests come in two layers, so a failure says which half broke:

| Layer | What it proves | Runs |
|---|---|---|
| **Rules**, offline | Given the right numbers, the code reaches the right decision on all 20 | `node dev/run-local.mjs`, on every push (CI) |
| **Reading**, on n8n | The model copies the numbers off the photo correctly | A real run, scored with `node dev/score-run.mjs` |

## What the accountant gets

<img src="assets/report.png" alt="The monthly PDF: 20 receipts, 12 passed, 8 need attention, VAT and total of the passed receipts, then the 8 receipts that need attention with the reason for each." width="100%">

One page on the 1st of the month: what needs fixing first, then every receipt. Flagged receipts are left out of the totals, so the VAT figure is one the accountant can file.

## The one rule

**The model copies. The code calculates.** The prompt tells the model to write down every number exactly as printed, even when it looks wrong, and never to calculate anything. All the maths happens in the *Check receipts* node: 16% of the subtotal, subtotal + VAT = total, the items add up, the tax-number format, the duplicate key. If the model fixed a wrong VAT line "helpfully", the mistake would vanish before anyone saw it.

That rule is why the tests can be split in two. The model's job is a reading test, and the code's job is a maths test.

## The workflow

<img src="assets/workflow.png" alt="The workflow in n8n. Top: Run demo or Receipt email (Gmail) → Config → Collect receipts → Read receipt (AI) → Read past receipts → Check receipts → Save to sheet → Build reply → Reply to sender. Bottom: 1st of the month or Send report now → Config (report) → Read all receipts → Build monthly report → Make PDF → Download PDF → Email the accountant." width="100%">

Top: every receipt, from an email with the `receipts` label or from the demo. Bottom: the monthly report. *Read receipt (AI)* is the only model call; *Check receipts* is where every number is checked.

**Stack:** n8n · Claude Haiku for reading, on n8n's free AI credits · PDF.co for the PDF, also on the free credits · Google Sheets · Gmail. The VAT rate (16% Jordan, 15% Saudi Arabia), the tolerance (10 fils) and the tax-number format are in the *Config* node.

## What changed from the plan

| Plan | Built | Why |
|---|---|---|
| OpenAI Vision | Claude Haiku | Runs on n8n's free credits. It read the handwritten receipt correctly on the first try. |
| Google Docs template → Drive → PDF | HTML → PDF.co | No Docs or Drive credential to set up, and the report is code, so it can be tested. |
| A reply for each receipt | One reply for each email | Three receipts in one email get one answer listing all three. |
| (not in the plan) | Duplicates checked against the whole sheet | A receipt sent again next week is caught too, not only within the same email. |

## What it doesn't do

- **The receipts here are generated.** They were rendered from HTML and 6 were made to look like phone photos. Real ones are blurrier, folded and cut off. 60/60 is a result on this set, not a promise.
- **The tax number is checked for format, not looked up.** A well-formed fake number passes.
- **A duplicate is same vendor, same date, same total.** Two real purchases that match on all three get flagged, on purpose, for a person to look at.
- **It doesn't reject anything.** Every receipt is logged. ⚠️ means "check with the vendor", not "deleted".

## Run it yourself

1. In n8n, go to **Workflows → Import from File** and choose [`workflow.json`](workflow.json).
2. Make a Google Sheet with this header row:
   `received_at, file, source, from, vendor, tax_id, invoice_no, date, subtotal, vat, total, correct_vat, currency, handwritten, status, issues, dup_key`
3. In **Config** and **Config (report)**, set `sheet_id`, `sheet_tab` and `accountant_email`. Change the VAT rate there if you're not in Jordan.
4. Connect Gmail and Google Sheets. On **Read receipt (AI)** and **Make PDF**, choose n8n free credits.
5. Click **Run demo (20 receipts)**. The sheet fills in about a minute. Then click **Send report now** for the PDF.
6. For real receipts: make a Gmail label `receipts`, publish the workflow, and send yourself a photo with that label.

To run the tests: `node dev/run-local.mjs` (rules, offline). After a real run, save the *Check receipts* output as JSON and run `node dev/score-run.mjs <file>`.

This export contains no credentials or IDs, and [a check](scripts/check-clean.mjs) runs on every push.

## العربية

<div dir="rtl">

الموظف بيصوّر فاتورة المشتريات وبيبعتها بالإيميل. خلال ثواني، النظام بيقرأها وبيفحص الضريبة والمجموع والرقم الضريبي للمورّد، وإذا كانت الفاتورة انبعتت قبل. بعدين بيسجّلها بشيت وبيرد على المرسل. وأول كل شهر، المحاسب بيوصله PDF فيه كل الفواتير، واللي بدها تصليح بأوله.

القاعدة الوحيدة: **الذكاء الاصطناعي بينقل الأرقام، والكود بيحسب.** الموديل ممنوع يصلّح أي رقم، حتى لو شافه غلط. لأنو لو صلّح الضريبة "بلطف"، الغلط بيختفي قبل ما حدا يشوفه.

التوثيق هالمرة هو نتائج الاختبار نفسها. 20 فاتورة، عارفة جوابها الصح مسبقاً، وفيها أخطاء مزروعة: ضريبة غلط، رقم ضريبي غلط، فواتير مكررة، وفاتورة بخط اليد. النتيجة: 20 من 20 قرار صح، و60 من 60 رقم انقرأ بالفلس. بس الفواتير مولّدة، فالرقم هاد مش وعد على فواتير حقيقية مصورة بالجوال.

المشروع تجريبي على شركة وفواتير خيالية، وهو اليوم الرابع من تحدي "7 أيام · 7 مشاريع".

</div>

---

<p align="center">Built by <a href="https://portfolio-mauve-seven-44.vercel.app/"><b>Tala Safadi</b></a>, AI Engineer · <a href="https://www.linkedin.com/in/talasfdi">LinkedIn</a><br>More systems: <a href="https://github.com/Sfditala/parent-voice-report">Parent Voice Report</a> · <a href="https://github.com/Sfditala/blind-cv-screener">Blind CV Screener</a> · <a href="https://github.com/Sfditala/review-to-kitchen-report">Review to Kitchen Report</a></p>
