import { notFound } from '../errors.js';
import { parseId } from './testCaseService.js';

export function createSuiteService({ suites }) {
  return {
    list: () => suites.findAll(),
    get(rawId) {
      const suite = suites.findById(parseId(rawId));
      if (!suite) throw notFound('Набір тестів не знайдено.');
      return suite;
    },
  };
}
