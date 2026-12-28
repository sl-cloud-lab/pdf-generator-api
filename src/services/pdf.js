import os from 'node:os';
import pLimit from 'p-limit';
import { chromium, errors as playwrightErrors } from 'playwright';
import { PdfGenerationError, PdfTimeoutError, ServiceUnavailableError } from '../errors.js';
import { logger } from '../logger.js';

const CONCURRENCY = Number(process.env.PDF_CONCURRENCY) || os.availableParallelism();
const MAX_QUEUE = Number(process.env.PDF_MAX_QUEUE) || 50;
const TIMEOUT_MS = Number(process.env.PDF_TIMEOUT_MS) || 15_000;

const limit = pLimit(CONCURRENCY);
const CHROMIUM_ARGS = (process.env.CHROMIUM_ARGS || '').split(/\s+/).filter(Boolean);

let browserPromise;

function getBrowser() {
  if (!browserPromise) {
    const promise = chromium
      .launch({ args: CHROMIUM_ARGS })
      .then((browser) => {
        browser.on('disconnected', () => {
          logger.error('browser disconnected; will relaunch on next request');
          if (browserPromise === promise) browserPromise = undefined;
        });
        return browser;
      })
      .catch((err) => {
        if (browserPromise === promise) browserPromise = undefined;
        throw err;
      });
    browserPromise = promise;
  }
  return browserPromise;
}

export async function warmUp() {
  const start = performance.now();
  await getBrowser();
  logger.info({ ms: Math.round(performance.now() - start), concurrency: CONCURRENCY }, 'browser ready');
}

async function render(html, { waitUntil, javascript, pdfOptions }) {
  let context;
  try {
    const browser = await getBrowser();
    context = await browser.newContext({ javaScriptEnabled: javascript });
    const page = await context.newPage();
    page.setDefaultTimeout(TIMEOUT_MS);

    const t0 = performance.now();
    await page.setContent(html, { waitUntil });
    const t1 = performance.now();
    const pdf = await page.pdf({ format: 'A4', printBackground: true, ...pdfOptions });
    const t2 = performance.now();

    logger.debug({ waitUntil, javascript, setContentMs: Math.round(t1 - t0), pdfMs: Math.round(t2 - t1) }, 'pdf timing');
    return pdf;
  } catch (err) {
    if (err instanceof playwrightErrors.TimeoutError) throw new PdfTimeoutError(undefined, err);
    throw new PdfGenerationError('Failed to generate PDF.', err);
  } finally {
    if (context) await context.close().catch((err) => logger.warn({ err }, 'failed to close context'));
  }
}

export function generatePdf(html, { waitUntil = 'load', javascript = false, options } = {}) {
  if (limit.pendingCount >= MAX_QUEUE) throw new ServiceUnavailableError();
  return limit(() => render(html, { waitUntil, javascript, pdfOptions: options }));
}

export async function closeBrowser() {
  if (!browserPromise) return;
  const browser = await browserPromise.catch(() => undefined);
  await browser?.close().catch((err) => logger.warn({ err }, 'failed to close browser'));
}
