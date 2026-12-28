import express from 'express';
import routes from './routes/index.js';
import { requestLogger } from './middleware/requestLogger.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(requestLogger);
app.use(express.json({ limit: '5mb' }));
app.use(routes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
