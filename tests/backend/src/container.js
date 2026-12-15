import { createRunController } from './controllers/runController.js';
import { createSuiteController } from './controllers/suiteController.js';
import { createTestCaseController } from './controllers/testCaseController.js';
import { createAuthController } from './controllers/authController.js';
import { createAuditController } from './controllers/auditController.js';
import { EventPublisher } from './patterns/observer/eventPublisher.js';
import { AuditLogObserver } from './patterns/observer/observers/auditLogObserver.js';
import { LogObserver } from './patterns/observer/observers/logObserver.js';
import { createRunRepository } from './repositories/runRepository.js';
import { createSuiteRepository } from './repositories/suiteRepository.js';
import { createTestCaseRepository } from './repositories/testCaseRepository.js';
import { createAuditRepository } from './repositories/auditRepository.js';
import { createUserRepository } from './repositories/userRepository.js';
import { createAuditService } from './services/auditService.js';
import { createAuthService } from './services/authService.js';
import { createRunService } from './services/runService.js';
import { createSuiteService } from './services/suiteService.js';
import { createTestCaseService } from './services/testCaseService.js';

// Збирає шари «знизу вгору»: Repository → Service → Controller.
// Кожен шар отримує залежності через параметри, тому їх легко підміняти в тестах.
export function createContainer(db, config, logger) {
  const repositories = {
    testCases: createTestCaseRepository(db),
    suites: createSuiteRepository(db),
    runs: createRunRepository(db),
    users: createUserRepository(db),
    audit: createAuditRepository(db),
  };

  // Observer: видавець подій і підписані на нього спостерігачі (аудит у БД та журнал сервера)
  const events = new EventPublisher({ onError: (error) => logger?.error(error) });
  events.subscribe(new AuditLogObserver(repositories.audit));
  if (logger) events.subscribe(new LogObserver(logger));
  const services = {
    testCases: createTestCaseService(repositories, events),
    suites: createSuiteService(repositories),
    runs: createRunService(repositories),
    auth: createAuthService(repositories, config),
    audit: createAuditService(repositories),
  };
  const controllers = {
    testCases: createTestCaseController(services.testCases),
    suites: createSuiteController(services.suites),
    runs: createRunController(services.runs),
    auth: createAuthController(services.auth),
    audit: createAuditController(services.audit),
  };
  return { repositories, services, controllers, events };
}
