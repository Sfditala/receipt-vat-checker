"""assets/receipts-grid.png: the 20 demo receipts as tiles, each with what the system decided.
Reads the scored run (dev/runs/run-41.json) and the truth.   python3 dev/make-visuals.py"""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

root = Path(__file__).resolve().parent.parent
truth = json.loads((root / 'data/receipts/truth.json').read_text())
run = {r['file']: r for r in json.loads((root / 'dev/runs/run-41.json').read_text())}
LABEL = {'vat_wrong': 'VAT error', 'tax_id_wrong': 'bad tax no.', 'duplicate': 'duplicate', 'handwritten': 'handwritten', 'clean': 'clean'}
font = lambda s, bold=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)

TW, TH, PAD, COLS = 300, 380, 18, 5
rows = (len(truth) + COLS - 1) // COLS
W, H = COLS * TW + (COLS + 1) * PAD, rows * (TH + 70) + (rows + 1) * PAD + 70
img = Image.new('RGB', (W, H), '#0a0a0a')
d = ImageDraw.Draw(img)
d.text((PAD, 22), '20 demo receipts · what the system decided on the real run', font=font(26, True), fill='#f5f5f5')
for i, t in enumerate(truth):
    x = PAD + (i % COLS) * (TW + PAD); y = 70 + PAD + (i // COLS) * (TH + 70 + PAD)
    r = run[t['file']]
    flagged = r['status'] != '✅'
    tile = Image.open(root / 'data/receipts' / t['file']).convert('RGB')
    tile = ImageOps.contain(tile, (TW, TH))
    bg = Image.new('RGB', (TW, TH), '#161616'); bg.paste(tile, ((TW - tile.width) // 2, (TH - tile.height) // 2))
    img.paste(bg, (x, y))
    col = '#fb923c' if flagged else '#34d399'
    d.rectangle([x, y, x + TW - 1, y + TH - 1], outline=col, width=4)
    d.rounded_rectangle([x + 10, y + TH - 46, x + 120, y + TH - 12], radius=8, fill=col)
    d.text((x + 20, y + TH - 41), 'FLAGGED' if flagged else 'PASSED', font=font(18, True), fill='#0a0a0a')
    d.text((x, y + TH + 8), f"{t['id']} · planted: {LABEL[t['planted']]}", font=font(17, True), fill='#e5e5e5')
    reason = {'clean': 'all checks passed', 'handwritten': 'read correctly, passed'}.get(t['planted']) or \
             {'vat_wrong': 'VAT' if 'VAT' in r['issues'] else 'total', 'tax_id_wrong': 'tax number', 'duplicate': 'duplicate'}[t['planted']] + ' caught'
    d.text((x, y + TH + 34), ('phone photo · ' if t['photo'] else '') + reason, font=font(16), fill='#a1a1a1')
img.save(root / 'assets/receipts-grid.png', optimize=True)
print('assets/receipts-grid.png', img.size)
