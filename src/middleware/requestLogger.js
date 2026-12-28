import { randomUUID } from 'node:crypto';
import { logger } from '../logger.js';

const levelFor = (statusCode) => {
  if (statusCode >= 500) return 'error';
  if (statusCode >= 400) return 'warn';
  return 'info';
};

export function requestLogger(req, res, next) {
  const id = req.headers['x-request-id'] || randomUUID();
  const start = performance.now();
  req.id = id;
  req.log = logger.child({ reqId: id });
  res.setHeader('X-Request-Id', id);

  if (req.url !== '/health') {
    res.on('finish', () => {
      const { statusCode } = res;
      req.log[levelFor(statusCode)](
        {
          req: { id, method: req.method, url: req.url },
          res: { statusCode },
          responseTime: Math.round(performance.now() - start),
          err: res.err,
        },
        res.err ? 'request errored' : 'request completed',
      );
    });
  }

  next();
}
