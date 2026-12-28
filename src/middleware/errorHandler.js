import { AppError, NotFoundError } from '../errors.js';

export function notFoundHandler(req, res, next) {
  next(new NotFoundError(`Route ${req.method} ${req.path} not found.`));
}

export function errorHandler(err, req, res, next) {
  let appErr = err;
  if (!(err instanceof AppError)) {
    const status = err.status ?? err.statusCode;
    if (status >= 400 && status < 500) {
      appErr = new AppError(err.type === 'entity.too.large' ? 'Payload too large.' : 'Invalid request.', {
        status,
        code: 'BAD_REQUEST',
      });
    } else {
      appErr = new AppError('Internal server error.', { cause: err });
    }
  }

  res.err = appErr.status >= 500 ? err : appErr;

  if (res.headersSent) return next(err);

  res.status(appErr.status).json({
    error: {
      code: appErr.code,
      message: appErr.expose ? appErr.message : 'Internal server error.',
      ...(appErr.details && { details: appErr.details }),
      requestId: req.id,
    },
  });
}
