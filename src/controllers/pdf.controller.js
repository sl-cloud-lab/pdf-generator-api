import { renderTemplate } from '../services/templates.js';
import { generatePdf } from '../services/pdf.js';

export async function createPdf(req, res) {
  const { template, data = {}, html, options, waitUntil, javascript } = req.body;
  const content = html ?? (await renderTemplate(template, data));
  const pdf = await generatePdf(content, { waitUntil, javascript, options });

  res.set({
    'Content-Type': 'application/pdf',
    'Content-Disposition': 'inline; filename="document.pdf"',
  });
  res.send(pdf);
}
