import { createRunController } from './controllers/runController.js';
import { createSuiteController } from './controllers/suiteController.js';
import { createTestCaseController } from './controllers/testCaseController.js';
import { createAuthController } from './controllers/authController.js';
import { createRunRepository } from './repositories/runRepository.js';
import { createSuiteRepository } from './repositories/suiteRepository.js';
import { createTestCaseRepository } from './repositories/testCaseRepository.js';
import { createUserRepository } from './repositories/userRepository.js';
import { createAuthService } from './services/authService.js';
import { createRunService } from './services/runService.js';
import { createSuiteService } from './services/suiteService.js';
import { createTestCaseService } from './services/testCaseService.js';

// Збирає шари «знизу вгору»: Repository → Service → Controller.
// Кожен шар отримує залежності через параметри, тому їх легко підміняти в тестах.
export function createContainer(db, config) {
  const repositories = {
    testCases: createTestCaseRepository(db),
    suites: createSuiteRepository(db),
    runs: createRunRepository(db),
    users: createUserRepository(db),
  };
  const services = {
    testCases: createTestCaseService(repositories),
    suites: createSuiteService(repositories),
    runs: createRunService(repositories),
    auth: createAuthService(repositories, config),
  };
  const controllers = {
    testCases: createTestCaseController(services.testCases),
    suites: createSuiteController(services.suites),
    runs: createRunController(services.runs),
    auth: createAuthController(services.auth),
  };
  return { repositories, services, controllers };
}
