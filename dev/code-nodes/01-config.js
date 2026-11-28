// ============================================================
//  ⚙️ CONFIG: the only node you need to edit
// ============================================================
return [{
  json: {
    company: 'Ufuq Marketing',

    // Tax rules, checked in code (never by the model)
    country: 'Jordan',
    vat_rate: 0.16,              // Jordan GST 16% · Saudi Arabia: 0.15
    currency: 'JOD',
    tolerance: 0.010,            // 10 fils: rounding on the receipt is allowed up to this
    tax_id_pattern: '^\\d{9}$',  // what a valid vendor tax number looks like here

    // Sheet (tab name as shown at the bottom of the sheet)
    sheet_id: 'YOUR_GOOGLE_SHEET_ID',
    sheet_tab: 'Untitled',

    // Monthly report goes to
    accountant_email: 'accountant@example.com',

    // Demo: 20 receipts from the repo
    demo_zip_url: 'https://raw.githubusercontent.com/Sfditala/receipt-vat-checker/main/data/demo-receipts.zip',
  },
}];
