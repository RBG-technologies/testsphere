import { Router } from 'express';
import { listAllBugs, resetBugsToDefaults, updateBugConfig } from '../bugs/bugService.js';
import { AppEnvironment, config } from '../config/env.js';
import { seedDatabase } from '../db/seedService.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

// Strictly instructor-only endpoints; normal users never get access or bug metadata
router.use(authenticate, requireRole('instructor'));

router.get('/bugs', async (_req, res) => {
  try {
    const bugs = await listAllBugs();
    res.status(200).json({
      environment: config.appEnv,
      totalBugs: bugs.length,
      activeInCurrentEnv: bugs.filter((b) => b.activeInCurrentEnv).length,
      bugs: bugs.map((b) => ({
        bugId: b.bug_id,
        title: b.title,
        category: b.category,
        module: b.module,
        severity: b.severity,
        description: b.description,
        expectedBehavior: b.expected_behavior,
        actualBehavior: b.actual_behavior,
        environments: b.environments,
        enabled: Number(b.enabled) === 1,
        fixed: Number(b.fixed) === 1,
        activeInCurrentEnv: b.activeInCurrentEnv,
        updatedAt: b.updated_at,
      })),
    });
  } catch (err) {
    console.error('[Instructor List Bugs Error]', err);
    res.status(500).json({ error: 'Failed to load bug registry.' });
  }
});

router.patch('/bugs/:bugId', async (req, res) => {
  try {
    const bugId = String(req.params.bugId).toUpperCase();
    const { enabled, fixed, environments } = req.body || {};

    let validEnvs: AppEnvironment[] | undefined = undefined;
    if (Array.isArray(environments)) {
      validEnvs = environments
        .map((e) => String(e).toUpperCase())
        .filter((e): e is AppEnvironment => ['DEV', 'QA', 'UAT'].includes(e));
    }

    const updated = await updateBugConfig(bugId, {
      enabled: enabled !== undefined ? Boolean(enabled) : undefined,
      fixed: fixed !== undefined ? Boolean(fixed) : undefined,
      environments: validEnvs,
    });

    if (!updated) {
      res.status(404).json({ error: `Bug "${bugId}" not found.` });
      return;
    }

    res.status(200).json({
      message: `Updated ${bugId}`,
      bug: {
        bugId: updated.bug_id,
        title: updated.title,
        environments: updated.environments,
        enabled: Number(updated.enabled) === 1,
        fixed: Number(updated.fixed) === 1,
        activeInCurrentEnv: updated.activeInCurrentEnv,
      },
    });
  } catch (err) {
    console.error('[Instructor Update Bug Error]', err);
    res.status(500).json({ error: 'Failed to update bug configuration.' });
  }
});

router.post('/bugs/reset', async (_req, res) => {
  try {
    await resetBugsToDefaults();
    res.status(200).json({ message: 'All intentional bugs restored to default environment assignments.' });
  } catch (err) {
    console.error('[Instructor Reset Bugs Error]', err);
    res.status(500).json({ error: 'Failed to reset bug defaults.' });
  }
});

router.post('/reset-data', async (_req, res) => {
  try {
    const result = await seedDatabase(true);
    res.status(200).json({
      message: `Environment ${result.env} has been reset to its original seeded state (30 products, 10 customers, 15 orders, 5 coupons, 34 bugs).`,
      env: result.env,
    });
  } catch (err) {
    console.error('[Instructor Reset Data Error]', err);
    res.status(500).json({ error: 'Failed to reset environment data.' });
  }
});

export default router;

