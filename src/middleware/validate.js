import Ajv from 'ajv';
import { BadRequestError } from '../errors.js';

const ajv = new Ajv({ allErrors: true, strict: true, strictRequired: false });

function formatErrors(errors) {
  return errors.map((e) => {
    const path = e.instancePath || '/';
    if (e.keyword === 'additionalProperty' || e.keyword === 'additionalProperties') {
      return { path: `${path === '/' ? '' : path}/${e.params.additionalProperty}`, message: 'is not allowed' };
    }
    if (e.keyword === 'required') {
      return { path, message: `must have property "${e.params.missingProperty}"` };
    }
    if (e.keyword === 'enum') {
      return { path, message: `must be one of: ${e.params.allowedValues.join(', ')}` };
    }
    return { path, message: e.message };
  });
}

export function validateBody(schema) {
  const validate = ajv.compile(schema);
  return (req, res, next) => {
    req.body ??= {};
    if (!validate(req.body)) {
      const errors = validate.errors;
      const onlyOneOf = errors.every((e) => e.keyword === 'oneOf' || e.keyword === 'required');
      if (onlyOneOf && errors.some((e) => e.keyword === 'oneOf')) {
        throw new BadRequestError('Request validation failed.', [
          { path: '/', message: 'provide exactly one of "template" (with optional "data") or "html"' },
        ]);
      }
      throw new BadRequestError('Request validation failed.', formatErrors(errors));
    }
    next();
  };
}
