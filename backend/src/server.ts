import { createApp } from './app.js';
import { config } from './config/env.js';
import { seedDatabase } from './db/seedService.js';

async function start() {
  await seedDatabase(false);
  const app = createApp();

  app.listen(config.port, () => {
    console.log(
      `[TestSphere API] Environment=${config.appEnv} Port=${config.port} Debug=${config.debugLogging}`
    );
    console.log(`[TestSphere Swagger] http://localhost:${config.port}/api/docs`);
  });
}

start().catch((err) => {
  console.error('[TestSphere Startup Error]', err);
  process.exit(1);
});

