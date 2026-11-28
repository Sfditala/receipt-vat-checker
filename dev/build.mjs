// Assembles ../workflow.json from the Code-node sources in ./code-nodes.
// Edit the .js files, then run:  node dev/build.mjs
// If dev/local.json (git-ignored) exists, it also writes ../workflow.local.json with my own
// sheet ID, email and credential IDs for import. The committed workflow.json keeps placeholders.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const code = (f) => readFileSync(join(here, 'code-nodes', f), 'utf8');
const id = (name) => { const h = createHash('sha1').update('d4:' + name).digest('hex'); return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`; };
const local = existsSync(join(here, 'local.json')) ? JSON.parse(readFileSync(join(here, 'local.json'), 'utf8')) : null;

const nodes = [];
const add = (name, type, typeVersion, [col, row], parameters, extra = {}) =>
  nodes.push({ id: id(name), name, type, typeVersion, position: [col * 224, row * 220], parameters, ...extra });
const codeNode = (name, src, pos, extra = {}) => add(name, 'n8n-nodes-base.code', 2, pos, { jsCode: src }, extra);
const sheetsCred = { googleSheetsOAuth2Api: { name: 'Google Sheets account' } };
const gmailCred = { gmailOAuth2: { name: 'Gmail account' } };
const sheet = (cfg) => ({ documentId: { __rl: true, mode: 'id', value: `={{ $('${cfg}').first().json.sheet_id }}` }, sheetName: { __rl: true, mode: 'name', value: `={{ $('${cfg}').first().json.sheet_tab }}` } });
const COLS = ['received_at', 'file', 'source', 'from', 'vendor', 'tax_id', 'invoice_no', 'date', 'subtotal', 'vat', 'total', 'correct_vat', 'currency', 'handwritten', 'status', 'issues', 'dup_key'];

add('Note · Setup', 'n8n-nodes-base.stickyNote', 1, [-1, -2.6], {
  width: 560, height: 360, color: 4,
  content: [
    '## ⚙️ Before the first run · قبل أول تشغيل',
    '1. **Config** + **Config (report)** ← `sheet_id`, `sheet_tab`, `accountant_email`, VAT rate and tax-number format',
    '2. **Receipt email** + **Reply to sender** + **Email the accountant** ← Gmail OAuth2',
    '3. **Read past receipts** + **Save to sheet** + **Read all receipts** ← Google Sheets OAuth2',
    '4. **Read receipt (AI)** + **Make PDF** ← on n8n Cloud pick **n8n free credits**',
    '5. In Gmail, make a label `receipts`. Emails with that label and an image attachment are read.',
    '',
    '▶ **Run demo (20 receipts)** downloads the demo receipts from the repo. **Send report now** builds the PDF.',
  ].join('\n'),
});

// ---- A · every receipt ----
add('Receipt email', 'n8n-nodes-base.gmailTrigger', 1.4, [0, 0], {
  pollTimes: { item: [{ mode: 'everyMinute' }] }, simple: false,
  filters: { q: 'label:receipts has:attachment', readStatus: 'unread' },
  options: { downloadAttachments: true, dataPropertyAttachmentsPrefixName: 'attachment_' },
}, { credentials: gmailCred });
add('Run demo (20 receipts)', 'n8n-nodes-base.manualTrigger', 1, [0, 1], {});
add('Download demo receipts', 'n8n-nodes-base.httpRequest', 4.2, [1, 1], {
  url: 'https://raw.githubusercontent.com/Sfditala/receipt-vat-checker/main/data/demo-receipts.zip',
  options: { response: { response: { responseFormat: 'file' } } } });
add('Unzip demo receipts', 'n8n-nodes-base.compression', 1.1, [2, 1], { operation: 'decompress', binaryPropertyName: 'data', outputPrefix: 'file_' });
codeNode('Config', code('01-config.js'), [3, 0.5]);
codeNode('Collect receipts', code('02-collect.js'), [4, 0.5]);
add('Read receipt (AI)', '@n8n/n8n-nodes-langchain.anthropic', 1, [5, 0.5], {
  resource: 'image', operation: 'analyze', modelId: { __rl: true, mode: 'id', value: 'claude-haiku-5-5' },
  text: code('prompt.txt'), inputType: 'binary', binaryPropertyName: 'data', simplify: true, options: { maxTokens: 4000 },
}, { credentials: { anthropicApi: { name: 'Gateway credits' } }, retryOnFail: true, maxTries: 3, waitBetweenTries: 5000 });
add('Read past receipts', 'n8n-nodes-base.googleSheets', 4.5, [6, 0.5], { operation: 'read', ...sheet('Config'), options: {} },
  { credentials: sheetsCred, executeOnce: true, alwaysOutputData: true });
codeNode('Check receipts', code('03-check.js'), [7, 0.5]);
add('Save to sheet', 'n8n-nodes-base.googleSheets', 4.5, [8, 0.5], {
  operation: 'append', ...sheet('Config'),
  columns: { mappingMode: 'defineBelow', matchingColumns: [], value: Object.fromEntries(COLS.map((c) => [c, `={{ $json.${c} }}`])),
    schema: COLS.map((c) => ({ id: c, displayName: c, required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true })) },
  options: { cellFormat: 'RAW' } }, { credentials: sheetsCred });
codeNode('Build reply', code('04-reply.js'), [9, 0.5], { executeOnce: true });
add('Reply to sender', 'n8n-nodes-base.gmail', 2.1, [10, 0.5], {
  resource: 'message', operation: 'reply', messageId: '={{ $json.messageId }}', emailType: 'html', message: '={{ $json.html }}', options: { appendAttribution: false },
}, { credentials: gmailCred });

// ---- B · monthly report ----
add('1st of the month 08:00', 'n8n-nodes-base.scheduleTrigger', 1.2, [0, 2.6], {
  rule: { interval: [{ field: 'months', monthsInterval: 1, triggerAtDayOfMonth: 1, triggerAtHour: 8, triggerAtMinute: 0 }] } });
add('Send report now', 'n8n-nodes-base.manualTrigger', 1, [0, 3.6], {});
codeNode('Config (report)', code('01-config.js'), [3, 3.1]);
add('Read all receipts', 'n8n-nodes-base.googleSheets', 4.5, [4, 3.1], { operation: 'read', ...sheet('Config (report)'), options: {} }, { credentials: sheetsCred });
codeNode('Build monthly report', code('05-monthly-report.js').replace(/\$\('Config'\)/g, "$('Config (report)')"), [5, 3.1], { executeOnce: true });
add('Make PDF', 'n8n-nodes-pdfco.PDFco Api', 1.1, [6, 3.1], {
  operation: 'URL/HTML to PDF', convertType: 'htmlToPDF', html: '={{ $json.html }}',
  advancedOptions: { name: '={{ $json.file_name }}', paperSize: 'a4', margins: '12mm', printBackground: true },
}, { credentials: { pdfcoApi: { name: 'Gateway credits' } } });
add('Download PDF', 'n8n-nodes-base.httpRequest', 4.2, [7, 3.1], { url: '={{ $json.url }}', options: { response: { response: { responseFormat: 'file' } } } });
add('Email the accountant', 'n8n-nodes-base.gmail', 2.1, [8, 3.1], {
  resource: 'message', operation: 'send', sendTo: "={{ $('Build monthly report').first().json.to }}",
  subject: "={{ $('Build monthly report').first().json.subject }}", emailType: 'html', message: "={{ $('Build monthly report').first().json.html }}",
  options: { appendAttribution: false, attachmentsUi: { attachmentsBinary: [{ property: 'data' }] } },
}, { credentials: gmailCred });

const connections = {};
for (const [a, b] of [
  ['Receipt email', 'Config'], ['Run demo (20 receipts)', 'Download demo receipts'], ['Download demo receipts', 'Unzip demo receipts'], ['Unzip demo receipts', 'Config'],
  ['Config', 'Collect receipts'], ['Collect receipts', 'Read receipt (AI)'], ['Read receipt (AI)', 'Read past receipts'], ['Read past receipts', 'Check receipts'],
  ['Check receipts', 'Save to sheet'], ['Save to sheet', 'Build reply'], ['Build reply', 'Reply to sender'],
  ['1st of the month 08:00', 'Config (report)'], ['Send report now', 'Config (report)'], ['Config (report)', 'Read all receipts'],
  ['Read all receipts', 'Build monthly report'], ['Build monthly report', 'Make PDF'], ['Make PDF', 'Download PDF'], ['Download PDF', 'Email the accountant'],
]) (connections[a] ??= { main: [[]] }).main[0].push({ node: b, type: 'main', index: 0 });

const wf = { name: 'D4 · receipt-vat-checker', nodes, connections, settings: { executionOrder: 'v1' }, pinData: {} };
writeFileSync(join(here, '..', 'workflow.json'), JSON.stringify(wf, null, 2) + '\n');
console.log(`workflow.json: ${nodes.length} nodes`);

if (local) {
  const mine = JSON.parse(JSON.stringify(wf));
  for (const n of mine.nodes) {
    if (n.name.startsWith('Config')) n.parameters.jsCode = n.parameters.jsCode
      .replace("'YOUR_GOOGLE_SHEET_ID'", JSON.stringify(local.sheet_id)).replace("'accountant@example.com'", JSON.stringify(local.accountant_email));
    for (const [type, c] of Object.entries(n.credentials || {})) if (local.credentials?.[type]) n.credentials[type] = local.credentials[type];
  }
  writeFileSync(join(here, '..', 'workflow.local.json'), JSON.stringify(mine, null, 2) + '\n');
  console.log('workflow.local.json: with my IDs (git-ignored)');
}
