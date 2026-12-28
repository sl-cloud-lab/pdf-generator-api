const cssLength = { anyOf: [{ type: 'string', minLength: 1, maxLength: 20 }, { type: 'number', minimum: 0 }] };

const pdfOptions = {
  type: 'object',
  additionalProperties: false,
  properties: {
    format: { enum: ['Letter', 'Legal', 'Tabloid', 'Ledger', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6'] },
    width: cssLength,
    height: cssLength,
    landscape: { type: 'boolean' },
    preferCSSPageSize: { type: 'boolean' },
    displayHeaderFooter: { type: 'boolean' },
    headerTemplate: { type: 'string', maxLength: 20_000 },
    footerTemplate: { type: 'string', maxLength: 20_000 },
    printBackground: { type: 'boolean' },
    scale: { type: 'number', minimum: 0.1, maximum: 2 },
    pageRanges: { type: 'string', maxLength: 100 },
    margin: {
      type: 'object',
      additionalProperties: false,
      properties: { top: cssLength, right: cssLength, bottom: cssLength, left: cssLength },
    },
  },
};

export const pdfRequestSchema = {
  type: 'object',
  properties: {
    template: { type: 'string', minLength: 1, maxLength: 1_000_000 },
    data: { type: 'object' },
    html: { type: 'string', minLength: 1 },
    javascript: { type: 'boolean' },
    waitUntil: { enum: ['load', 'domcontentloaded', 'networkidle'] },
    options: pdfOptions,
  },
  additionalProperties: false,
  oneOf: [{ required: ['template'] }, { required: ['html'] }],
};
