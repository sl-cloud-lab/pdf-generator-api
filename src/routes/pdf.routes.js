import { Router } from 'express';
import { createPdf } from '../controllers/pdf.controller.js';
import { validateBody } from '../middleware/validate.js';
import { pdfRequestSchema } from '../schemas/pdfRequest.js';

const router = Router();

router.post('/', validateBody(pdfRequestSchema), createPdf);

export default router;
