import dotenv from 'dotenv';
import path from 'node:path';

// Parse --env=DEV|QA|UAT BEFORE dynamically importing env/seedService
const envArg = process.argv.find((a) => a.startsWith('--env='));
if (envArg) {
  const targetEnv = envArg.split('=')[1].toUpperCase();
  process.env.APP_ENV = targetEnv;
  dotenv.config({ path: path.resolve(process.cwd(), `.env.${targetEnv.toLowerCase()}`), override: true });
}

async function main() {
  const { seedDatabase } = await import('./seedService.js');
  const forceReset = process.argv.includes('--reset') || Boolean(envArg);
  const result = await seedDatabase(forceReset);
  console.log(`[Seed] Environment=${result.env} Seeded=${result.seeded}`);
  process.exit(0);
}

main().catch((err) => {
  console.error('[Seed] Failed:', err);
  process.exit(1);
});
