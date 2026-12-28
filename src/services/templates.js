import { createHash } from 'node:crypto';
import Handlebars from 'handlebars';
import { BadRequestError } from '../errors.js';

const MAX_CACHED = 200;
const cache = new Map();

function summarize(err) {
  const lines = err.message.split('\n').filter(Boolean);
  return lines.length > 1 ? `${lines[0]} ${lines.at(-1)}` : lines[0];
}

function compile(source) {
  const key = createHash('sha256').update(source).digest('hex');
  const hit = cache.get(key);
  if (hit) {
    cache.delete(key);
    cache.set(key, hit);
    return hit;
  }
  let compiled;
  try {
    compiled = Handlebars.compile(source);
    compiled({});
  } catch (err) {
    throw new BadRequestError('Invalid template.', [{ path: '/template', message: summarize(err) }]);
  }
  cache.set(key, compiled);
  if (cache.size > MAX_CACHED) cache.delete(cache.keys().next().value);
  return compiled;
}

export function renderTemplate(source, data) {
  const fn = compile(source);
  try {
    return fn(data);
  } catch (err) {
    throw new BadRequestError('Template rendering failed.', [{ path: '/template', message: summarize(err) }]);
  }
}
