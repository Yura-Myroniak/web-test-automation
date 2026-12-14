import { notFound } from '../errors.js';
import { parseId } from './testCaseService.js';

export function createRunService({ runs }) {
  return {
    list: () => runs.findAll(),
    get(rawId) {
      const id = parseId(rawId);
      const run = runs.findById(id);
      if (!run) throw notFound('Прогін не знайдено.');
      return { ...run, results: runs.findResults(id) };
    },
  };
}
