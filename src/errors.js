export class AppError extends Error {
  constructor(message, { status = 500, code = 'INTERNAL_ERROR', details, cause, expose = status < 500 } = {}) {
    super(message, { cause });
    this.name = this.constructor.name;
    this.status = status;
    this.code = code;
    this.details = details;
    this.expose = expose;
  }
}

export class BadRequestError extends AppError {
  constructor(message = 'Bad request.', details) {
    super(message, { status: 400, code: 'BAD_REQUEST', details });
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found.') {
    super(message, { status: 404, code: 'NOT_FOUND' });
  }
}

export class PdfGenerationError extends AppError {
  constructor(message = 'Failed to generate PDF.', cause) {
    super(message, { status: 500, code: 'PDF_GENERATION_FAILED', cause });
  }
}

export class ServiceUnavailableError extends AppError {
  constructor(message = 'Service busy, try again shortly.') {
    super(message, { status: 503, code: 'SERVICE_BUSY', expose: true });
  }
}

export class PdfTimeoutError extends AppError {
  constructor(message = 'PDF generation timed out.', cause) {
    super(message, { status: 504, code: 'PDF_TIMEOUT', cause, expose: true });
  }
}
