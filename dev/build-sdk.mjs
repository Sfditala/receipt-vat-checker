// Writes dev/out/workflow-sdk.js: n8n Workflow SDK code with the Code-node sources inlined.
// Used to create the workflow in n8n through MCP.   node dev/build-sdk.mjs [--local]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const code = (f) => readFileSync(join(here, 'code-nodes', f), 'utf8');
const J = JSON.stringify;
const local = process.argv.includes('--local') && existsSync(join(here, 'local.json')) ? JSON.parse(readFileSync(join(here, 'local.json'), 'utf8')) : null;
let config = code('01-config.js');
if (local) config = config.replace("'YOUR_GOOGLE_SHEET_ID'", J(local.sheet_id)).replace("'accountant@example.com'", J(local.accountant_email));
const cred = (type, name) => (local?.credentials?.[type] ? `{ ${type}: { id: ${J(local.credentials[type].id)}, name: ${J(local.credentials[type].name)} } }` : `{ ${type}: newCredential(${J(name)}) }`);
const codeNode = (v, name, src, extra = '') => `const ${v} = node({ type: 'n8n-nodes-base.code', version: 2, config: { name: ${J(name)}${extra}, parameters: { jsCode: ${J(src)} } } });`;
const COLS = ['received_at', 'file', 'source', 'from', 'vendor', 'tax_id', 'invoice_no', 'date', 'subtotal', 'vat', 'total', 'correct_vat', 'currency', 'handwritten', 'status', 'issues', 'dup_key'];
const sheetDoc = `documentId: { __rl: true, mode: 'id', value: expr("{{ $('Config').first().json.sheet_id }}") }, sheetName: { __rl: true, mode: 'name', value: expr("{{ $('Config').first().json.sheet_tab }}") }`;

const sdk = `import { workflow, node, trigger, ifElse, newCredential, expr } from '@n8n/workflow-sdk';

// ---- A · every receipt, as it arrives ----
const email = trigger({ type: 'n8n-nodes-base.gmailTrigger', version: 1.4, config: { name: 'Receipt email', parameters: {
  pollTimes: { item: [{ mode: 'everyMinute' }] }, simple: false,
  filters: { q: 'label:receipts has:attachment', readStatus: 'unread' },
  options: { downloadAttachments: true, dataPropertyAttachmentsPrefixName: 'attachment_' } },
  credentials: ${cred('gmailOAuth2', 'Gmail')} } });
const demo = trigger({ type: 'n8n-nodes-base.manualTrigger', version: 1, config: { name: 'Run demo (20 receipts)' } });
const download = node({ type: 'n8n-nodes-base.httpRequest', version: 4.2, config: { name: 'Download demo receipts', parameters: {
  url: 'https://raw.githubusercontent.com/Sfditala/receipt-vat-checker/main/data/demo-receipts.zip', options: { response: { response: { responseFormat: 'file' } } } } } });
const unzip = node({ type: 'n8n-nodes-base.compression', version: 1.1, config: { name: 'Unzip demo receipts', parameters: { operation: 'decompress', binaryPropertyName: 'data', outputPrefix: 'file_' } } });
${codeNode('config', 'Config', config)}
${codeNode('collect', 'Collect receipts', code('02-collect.js'))}
const read = node({ type: '@n8n/n8n-nodes-langchain.anthropic', version: 1, config: { name: 'Read receipt (AI)', retryOnFail: true, maxTries: 3, waitBetweenTries: 5000, parameters: {
  resource: 'image', operation: 'analyze', modelId: { __rl: true, mode: 'id', value: 'claude-haiku-5-5' },
  text: ${J(readFileSync(join(here, 'code-nodes', 'prompt.txt'), 'utf8'))}, inputType: 'binary', binaryPropertyName: 'data', simplify: true,
  options: { maxTokens: 4000 } } } });
const past = node({ type: 'n8n-nodes-base.googleSheets', version: 4.5, config: { name: 'Read past receipts', executeOnce: true, alwaysOutputData: true, parameters: {
  operation: 'read', ${sheetDoc}, options: {} }, credentials: ${cred('googleSheetsOAuth2Api', 'Google Sheets')} } });
${codeNode('check', 'Check receipts', code('03-check.js'))}
const save = node({ type: 'n8n-nodes-base.googleSheets', version: 4.5, config: { name: 'Save to sheet', parameters: {
  operation: 'append', ${sheetDoc},
  columns: { mappingMode: 'defineBelow', matchingColumns: [], value: { ${COLS.map((c) => `${c}: expr('{{ $json.${c} }}')`).join(', ')} },
    schema: [${COLS.map((c) => `{ id: ${J(c)}, displayName: ${J(c)}, required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true }`).join(', ')}] },
  options: { cellFormat: 'RAW' } }, credentials: ${cred('googleSheetsOAuth2Api', 'Google Sheets')} } });
${codeNode('reply', 'Build reply', code('04-reply.js'), ', executeOnce: true')}
const send = node({ type: 'n8n-nodes-base.gmail', version: 2.1, config: { name: 'Reply to sender', parameters: {
  resource: 'message', operation: 'reply', messageId: expr('{{ $json.messageId }}'), emailType: 'html', message: expr('{{ $json.html }}'), options: { appendAttribution: false } },
  credentials: ${cred('gmailOAuth2', 'Gmail')} } });

// ---- B · monthly report ----
const monthly = trigger({ type: 'n8n-nodes-base.scheduleTrigger', version: 1.2, config: { name: '1st of the month 08:00', parameters: {
  rule: { interval: [{ field: 'months', monthsInterval: 1, triggerAtDayOfMonth: 1, triggerAtHour: 8, triggerAtMinute: 0 }] } } } });
const reportNow = trigger({ type: 'n8n-nodes-base.manualTrigger', version: 1, config: { name: 'Send report now' } });
${codeNode('configReport', 'Config  ', config).replace("name: \"Config  \"", "name: \"Config (report)\"")}
const readAll = node({ type: 'n8n-nodes-base.googleSheets', version: 4.5, config: { name: 'Read all receipts', parameters: {
  operation: 'read', documentId: { __rl: true, mode: 'id', value: expr("{{ $('Config (report)').first().json.sheet_id }}") }, sheetName: { __rl: true, mode: 'name', value: expr("{{ $('Config (report)').first().json.sheet_tab }}") }, options: {} },
  credentials: ${cred('googleSheetsOAuth2Api', 'Google Sheets')} } });
${codeNode('report', 'Build monthly report', code('05-monthly-report.js').replace(/\$\('Config'\)/g, "$('Config (report)')"), ', executeOnce: true')}
const pdf = node({ type: 'n8n-nodes-pdfco.PDFco Api', version: 1.1, config: { name: 'Make PDF', parameters: {
  operation: 'URL/HTML to PDF', convertType: 'htmlToPDF', html: expr('{{ $json.html }}'),
  advancedOptions: { name: expr('{{ $json.file_name }}'), paperSize: 'a4', margins: '12mm', printBackground: true } } } });
const getPdf = node({ type: 'n8n-nodes-base.httpRequest', version: 4.2, config: { name: 'Download PDF', parameters: {
  url: expr('{{ $json.url }}'), options: { response: { response: { responseFormat: 'file' } } } } } });
const mail = node({ type: 'n8n-nodes-base.gmail', version: 2.1, config: { name: 'Email the accountant', parameters: {
  resource: 'message', operation: 'send', sendTo: expr("{{ $('Build monthly report').first().json.to }}"),
  subject: expr("{{ $('Build monthly report').first().json.subject }}"), emailType: 'html',
  message: expr("{{ $('Build monthly report').first().json.html }}"),
  options: { appendAttribution: false, attachmentsUi: { attachmentsBinary: [{ property: 'data' }] } } },
  credentials: ${cred('gmailOAuth2', 'Gmail')} } });

export default workflow('receipt-vat-checker', 'D4 · receipt-vat-checker')
  .add(email).to(config).to(collect).to(read).to(past).to(check).to(save).to(reply).to(send)
  .add(demo).to(download).to(unzip).to(config)
  .add(monthly).to(configReport).to(readAll).to(report).to(pdf).to(getPdf).to(mail)
  .add(reportNow).to(configReport);
`;
mkdirSync(join(here, 'out'), { recursive: true });
writeFileSync(join(here, 'out', 'workflow-sdk.js'), sdk);
console.log('dev/out/workflow-sdk.js', sdk.length, 'chars');
