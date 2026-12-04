import { Router } from 'express';
import { AppEnvironment } from '../config/env.js';
import { db } from '../db/database.js';
import { resetPlaygroundEnvironment } from '../db/playgroundSeed.js';
import { EnvironmentConfig, getEnvironmentConfig, normalizeEnv } from '../environments/index.js';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth.js';

export const playgroundRouter = Router();

function getReqEnv(req: { headers: Record<string, unknown>; query: Record<string, unknown> }): AppEnvironment {
  return normalizeEnv(req.query.env || req.headers['x-target-env']);
}

async function getStoredEnvConfig(env: AppEnvironment): Promise<EnvironmentConfig> {
  const row = await db.get<{ config_json: string }>('SELECT config_json FROM pg_env_configs WHERE env = $1', [env]);
  if (row) {
    try {
      return JSON.parse(row.config_json) as EnvironmentConfig;
    } catch {
      // fallback to code config
    }
  }
  return getEnvironmentConfig(env);
}

// ==========================================
// 1. ENVIRONMENT MANAGEMENT
// ==========================================
playgroundRouter.get('/environments', async (req, res) => {
  try {
    const activeEnv = getReqEnv(req);
    const rows = await db.query<{ env: string; config_json: string }>('SELECT env, config_json FROM pg_env_configs');
    const envs: Record<AppEnvironment, EnvironmentConfig> = {
      DEV: getEnvironmentConfig('DEV'),
      QA: getEnvironmentConfig('QA'),
      UAT: getEnvironmentConfig('UAT'),
    };
    for (const row of rows) {
      const key = normalizeEnv(row.env);
      try {
        envs[key] = JSON.parse(row.config_json) as EnvironmentConfig;
      } catch {
        // retain fallback
      }
    }
    res.json({ activeEnv, environments: envs, activeConfig: envs[activeEnv] });
  } catch (err) {
    console.error('[Playground Environments Error]', err);
    res.status(500).json({ error: 'Failed to load environment configurations.' });
  }
});

playgroundRouter.put('/environments/:env', authenticate, requireRole('admin', 'instructor'), async (req, res) => {
  try {
    const target = normalizeEnv(req.params.env);
    const current = await getStoredEnvConfig(target);
    const updated: EnvironmentConfig = { ...current, ...(req.body || {}), env: target };
    await db.run(
      `INSERT INTO pg_env_configs (env, config_json, updated_at) VALUES ($1, $2, CURRENT_TIMESTAMP)
       ON CONFLICT (env) DO UPDATE SET config_json = EXCLUDED.config_json, updated_at = CURRENT_TIMESTAMP`,
      [target, JSON.stringify(updated)]
    );
    res.json({ message: `Environment ${target} updated.`, config: updated });
  } catch (err) {
    console.error('[Update Env Config Error]', err);
    res.status(500).json({ error: 'Failed to update environment config.' });
  }
});

playgroundRouter.post('/environments/:env/reset', authenticate, async (req, res) => {
  try {
    const target = normalizeEnv(req.params.env);
    await resetPlaygroundEnvironment(target);
    res.json({ message: `Playground practice data for ${target} has been reset to defaults.`, env: target });
  } catch (err) {
    console.error('[Reset Env Data Error]', err);
    res.status(500).json({ error: 'Failed to reset environment data.' });
  }
});

// ==========================================
// 2. MODULES & ELEMENT PROGRESS
// ==========================================
playgroundRouter.get('/modules', optionalAuth, async (req, res) => {
  try {
    const includeDisabled = req.query.all === 'true' && req.user && ['admin', 'instructor'].includes(req.user.role);
    const rows = await db.query<{
      id: number;
      slug: string;
      title: string;
      category: string;
      description: string;
      route: string;
      difficulty: string;
      enabled: number;
      sort_order: number;
    }>(
      `SELECT * FROM pg_modules ${includeDisabled ? '' : 'WHERE enabled = 1'} ORDER BY sort_order ASC, id ASC`
    );
    res.json({
      modules: rows.map((m) => ({
        id: Number(m.id),
        slug: m.slug,
        title: m.title,
        category: m.category,
        description: m.description,
        route: m.route,
        difficulty: m.difficulty,
        enabled: Boolean(m.enabled),
        sortOrder: Number(m.sort_order),
      })),
    });
  } catch (err) {
    console.error('[List Modules Error]', err);
    res.status(500).json({ error: 'Failed to load modules.' });
  }
});

playgroundRouter.post('/modules', authenticate, requireRole('admin', 'instructor'), async (req, res) => {
  try {
    const { slug = '', title = '', category = 'Elements Playground', description = '', route = '/elements', difficulty = 'Beginner' } = req.body || {};
    if (!String(slug).trim() || !String(title).trim()) {
      res.status(400).json({ error: 'Module slug and title are required.' });
      return;
    }
    const cleanSlug = String(slug).trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-');
    const ins = await db.run(
      `INSERT INTO pg_modules (slug, title, category, description, route, difficulty, enabled, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,1,99)`,
      [cleanSlug, String(title).trim(), String(category), String(description).trim(), String(route), String(difficulty)]
    );
    res.status(201).json({ id: ins.lastInsertRowid, slug: cleanSlug });
  } catch {
    res.status(409).json({ error: 'Module slug already exists.' });
  }
});

playgroundRouter.put('/modules/:slug', authenticate, requireRole('admin', 'instructor'), async (req, res) => {
  try {
    const slug = String(req.params.slug);
    const existing = await db.get<Record<string, unknown>>('SELECT * FROM pg_modules WHERE slug = $1', [slug]);
    if (!existing) {
      res.status(404).json({ error: 'Module not found.' });
      return;
    }
    const title = req.body?.title !== undefined ? String(req.body.title) : String(existing.title);
    const description = req.body?.description !== undefined ? String(req.body.description) : String(existing.description);
    const difficulty = req.body?.difficulty !== undefined ? String(req.body.difficulty) : String(existing.difficulty);
    const enabled = req.body?.enabled !== undefined ? (req.body.enabled ? 1 : 0) : Number(existing.enabled);

    await db.run(
      `UPDATE pg_modules SET title = $1, description = $2, difficulty = $3, enabled = $4, updated_at = CURRENT_TIMESTAMP WHERE slug = $5`,
      [title, description, difficulty, enabled, slug]
    );
    res.json({ message: 'Module updated.' });
  } catch (err) {
    console.error('[Update Module Error]', err);
    res.status(500).json({ error: 'Failed to update module.' });
  }
});

playgroundRouter.post('/elements/:slug/complete', authenticate, async (req, res) => {
  try {
    const env = getReqEnv(req);
    const slug = String(req.params.slug);
    const completed = req.body?.completed !== false ? 1 : 0;
    await db.run(
      `INSERT INTO pg_element_progress (user_id, element_slug, environment, completed, updated_at)
       VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
       ON CONFLICT (user_id, element_slug, environment)
       DO UPDATE SET completed = EXCLUDED.completed, updated_at = CURRENT_TIMESTAMP`,
      [req.user!.id, slug, env, completed]
    );
    res.json({ elementSlug: slug, environment: env, completed: Boolean(completed) });
  } catch (err) {
    console.error('[Element Progress Error]', err);
    res.status(500).json({ error: 'Failed to save element progress.' });
  }
});

// ==========================================
// 3. EXERCISES, ASSIGNMENTS & ASSESSMENTS
// ==========================================
playgroundRouter.get('/exercises', optionalAuth, async (req, res) => {
  try {
    const env = getReqEnv(req);
    const rows = await db.query<Record<string, unknown>>('SELECT * FROM pg_exercises ORDER BY id ASC');
    let attemptsByKey = new Map<string, { passed: boolean; bestScore: number; attempts: number }>();

    if (req.user) {
      const attempts = await db.query<{ exercise_key: string; passed: number; score: number }>(
        'SELECT exercise_key, passed, score FROM pg_exercise_attempts WHERE user_id = $1 AND environment = $2',
        [req.user.id, env]
      );
      for (const a of attempts) {
        const prev = attemptsByKey.get(a.exercise_key) || { passed: false, bestScore: 0, attempts: 0 };
        attemptsByKey.set(a.exercise_key, {
          passed: prev.passed || Number(a.passed) === 1,
          bestScore: Math.max(prev.bestScore, Number(a.score)),
          attempts: prev.attempts + 1,
        });
      }
    }

    res.json({
      environment: env,
      exercises: rows.map((ex) => {
        const key = String(ex.exercise_key);
        const stat = attemptsByKey.get(key);
        return {
          id: Number(ex.id),
          exerciseKey: key,
          moduleSlug: ex.module_slug,
          title: ex.title,
          difficulty: ex.difficulty,
          environment: ex.environment,
          applicationName: ex.application_name,
          description: ex.description,
          learningObjective: ex.learning_objective,
          preconditions: ex.preconditions,
          testData: JSON.parse(String(ex.test_data_json || '{}')),
          expectedResult: ex.expected_result,
          instructions: ex.instructions,
          hints: ex.hints,
          points: Number(ex.points),
          completed: Boolean(stat?.passed),
          bestScore: stat?.bestScore || 0,
          attempts: stat?.attempts || 0,
        };
      }),
    });
  } catch (err) {
    console.error('[List Exercises Error]', err);
    res.status(500).json({ error: 'Failed to load exercises.' });
  }
});

playgroundRouter.post('/exercises', authenticate, requireRole('admin', 'instructor'), async (req, res) => {
  try {
    const b = req.body || {};
    const key = String(b.exerciseKey || `EX-CUS-${Date.now().toString().slice(-4)}`).toUpperCase();
    if (!b.title || !b.instructions || !b.expectedAnswer) {
      res.status(400).json({ error: 'title, instructions, and expectedAnswer are required.' });
      return;
    }
    await db.run(
      `INSERT INTO pg_exercises (
        exercise_key, module_slug, title, difficulty, environment, application_name, description,
        learning_objective, preconditions, test_data_json, expected_result, instructions, hints,
        validation_type, expected_answer, points
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)`,
      [
        key,
        String(b.moduleSlug || 'elements-inputs'),
        String(b.title),
        String(b.difficulty || 'Beginner'),
        String(b.environment || 'ALL').toUpperCase(),
        String(b.applicationName || 'Elements Playground'),
        String(b.description || ''),
        String(b.learningObjective || 'Practice Playwright assertions'),
        String(b.preconditions || ''),
        JSON.stringify(b.testData || {}),
        String(b.expectedResult || b.expectedAnswer),
        String(b.instructions),
        String(b.hints || ''),
        String(b.validationType || 'exact'),
        String(b.expectedAnswer),
        Number(b.points || 10),
      ]
    );
    res.status(201).json({ exerciseKey: key });
  } catch {
    res.status(409).json({ error: 'Exercise key already exists.' });
  }
});

playgroundRouter.put('/exercises/:key', authenticate, requireRole('admin', 'instructor'), async (req, res) => {
  const key = String(req.params.key).toUpperCase();
  const ex = await db.get<Record<string, unknown>>('SELECT * FROM pg_exercises WHERE exercise_key = $1', [key]);
  if (!ex) {
    res.status(404).json({ error: 'Exercise not found.' });
    return;
  }
  await db.run(
    `UPDATE pg_exercises SET title = $1, instructions = $2, hints = $3, difficulty = $4, updated_at = CURRENT_TIMESTAMP WHERE exercise_key = $5`,
    [
      req.body?.title ?? ex.title,
      req.body?.instructions ?? ex.instructions,
      req.body?.hints ?? ex.hints,
      req.body?.difficulty ?? ex.difficulty,
      key,
    ]
  );
  res.json({ message: 'Exercise updated.' });
});

playgroundRouter.post('/exercises/:key/attempt', authenticate, async (req, res) => {
  try {
    const env = getReqEnv(req);
    const key = String(req.params.key).toUpperCase();
    const submitted = String(req.body?.answer || '').trim();
    const ex = await db.get<{
      exercise_key: string;
      validation_type: string;
      expected_answer: string;
      points: number;
    }>('SELECT exercise_key, validation_type, expected_answer, points FROM pg_exercises WHERE exercise_key = $1', [key]);

    if (!ex) {
      res.status(404).json({ error: 'Exercise not found.' });
      return;
    }

    const expected = String(ex.expected_answer).trim();
    const passed =
      ex.validation_type === 'contains'
        ? submitted.toLowerCase().includes(expected.toLowerCase())
        : submitted.toLowerCase() === expected.toLowerCase();

    const prevCountRow = await db.get<{ cnt: number }>(
      'SELECT COUNT(*) as cnt FROM pg_exercise_attempts WHERE user_id = $1 AND exercise_key = $2 AND environment = $3',
      [req.user!.id, key, env]
    );
    const attemptNumber = Number(prevCountRow?.cnt || 0) + 1;
    const score = passed ? Number(ex.points) : 0;

    await db.run(
      `INSERT INTO pg_exercise_attempts (user_id, exercise_key, environment, submitted_answer, passed, score, attempt_number)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [req.user!.id, key, env, submitted, passed ? 1 : 0, score, attemptNumber]
    );

    if (passed) {
      await db.run(
        `UPDATE pg_assignments SET status = 'Completed' WHERE user_id = $1 AND exercise_key = $2`,
        [req.user!.id, key]
      );
    }

    res.json({
      passed,
      score,
      attemptNumber,
      feedback: passed
        ? `Correct! You earned ${score} points in ${env}.`
        : 'Answer did not match expected validation result. Review the hints and retry.',
    });
  } catch (err) {
    console.error('[Submit Exercise Error]', err);
    res.status(500).json({ error: 'Failed to validate exercise attempt.' });
  }
});

playgroundRouter.delete('/exercises/:key/attempt', authenticate, async (req, res) => {
  const env = getReqEnv(req);
  const key = String(req.params.key).toUpperCase();
  await db.run('DELETE FROM pg_exercise_attempts WHERE user_id = $1 AND exercise_key = $2 AND environment = $3', [
    req.user!.id,
    key,
    env,
  ]);
  res.json({ message: 'Exercise attempts reset.' });
});

playgroundRouter.get('/assessments', optionalAuth, async (req, res) => {
  try {
    const env = getReqEnv(req);
    const rows = await db.query<Record<string, unknown>>('SELECT * FROM pg_assessments ORDER BY id ASC');
    let resultsByKey = new Map<string, { percentage: number; passed: boolean; attempts: number }>();
    if (req.user) {
      const results = await db.query<{ assessment_key: string; percentage: number; passed: number }>(
        'SELECT assessment_key, percentage, passed FROM pg_assessment_results WHERE user_id = $1 AND environment = $2',
        [req.user.id, env]
      );
      for (const r of results) {
        const prev = resultsByKey.get(r.assessment_key) || { percentage: 0, passed: false, attempts: 0 };
        resultsByKey.set(r.assessment_key, {
          percentage: Math.max(prev.percentage, Number(r.percentage)),
          passed: prev.passed || Number(r.passed) === 1,
          attempts: prev.attempts + 1,
        });
      }
    }

    res.json({
      environment: env,
      assessments: rows.map((a) => {
        const questions = JSON.parse(String(a.questions_json || '[]')) as Array<{
          id: string;
          prompt: string;
          options: string[];
          points: number;
        }>;
        const key = String(a.assessment_key);
        const stat = resultsByKey.get(key);
        return {
          id: Number(a.id),
          assessmentKey: key,
          title: a.title,
          assessmentType: a.assessment_type,
          environment: a.environment,
          moduleSlug: a.module_slug,
          timeLimitMinutes: Number(a.time_limit_minutes),
          passingScore: Number(a.passing_score),
          // Strip correctIndex from public payload so grading stays server-side
          questions: questions.map((q) => ({ id: q.id, prompt: q.prompt, options: q.options, points: q.points })),
          bestPercentage: stat?.percentage || 0,
          passed: Boolean(stat?.passed),
          attempts: stat?.attempts || 0,
        };
      }),
    });
  } catch (err) {
    console.error('[List Assessments Error]', err);
    res.status(500).json({ error: 'Failed to load assessments.' });
  }
});

playgroundRouter.post('/assessments/:key/submit', authenticate, async (req, res) => {
  try {
    const env = getReqEnv(req);
    const key = String(req.params.key).toUpperCase();
    const answers = (req.body?.answers || {}) as Record<string, number>;
    const durationSeconds = Number(req.body?.durationSeconds || 0);

    const row = await db.get<{ passing_score: number; questions_json: string }>(
      'SELECT passing_score, questions_json FROM pg_assessments WHERE assessment_key = $1',
      [key]
    );
    if (!row) {
      res.status(404).json({ error: 'Assessment not found.' });
      return;
    }

    const questions = JSON.parse(row.questions_json) as Array<{
      id: string;
      prompt: string;
      correctIndex: number;
      points: number;
    }>;

    let score = 0;
    let totalPoints = 0;
    const breakdown: Array<{ id: string; correct: boolean }> = [];

    for (const q of questions) {
      const pts = Number(q.points || 25);
      totalPoints += pts;
      const isCorrect = Number(answers[q.id]) === Number(q.correctIndex);
      if (isCorrect) score += pts;
      breakdown.push({ id: q.id, correct: isCorrect });
    }

    const percentage = totalPoints > 0 ? Math.round((score / totalPoints) * 100) : 0;
    const passed = percentage >= Number(row.passing_score);

    await db.run(
      `INSERT INTO pg_assessment_results (user_id, assessment_key, environment, score, total_points, percentage, passed, answers_json, duration_seconds)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [req.user!.id, key, env, score, totalPoints, percentage, passed ? 1 : 0, JSON.stringify(answers), durationSeconds]
    );

    res.json({
      assessmentKey: key,
      environment: env,
      score,
      totalPoints,
      percentage,
      passed,
      passingScore: Number(row.passing_score),
      breakdown,
    });
  } catch (err) {
    console.error('[Submit Assessment Error]', err);
    res.status(500).json({ error: 'Failed to grade assessment.' });
  }
});

playgroundRouter.get('/progress', authenticate, async (req, res) => {
  try {
    const env = getReqEnv(req);
    const totalExercisesRow = await db.get<{ cnt: number }>('SELECT COUNT(*) as cnt FROM pg_exercises');
    const totalElementsRow = await db.get<{ cnt: number }>(
      "SELECT COUNT(*) as cnt FROM pg_modules WHERE category = 'Elements Playground' AND enabled = 1"
    );
    const completedExercises = await db.query<{ exercise_key: string; score: number }>(
      'SELECT DISTINCT exercise_key, MAX(score) as score FROM pg_exercise_attempts WHERE user_id = $1 AND environment = $2 AND passed = 1 GROUP BY exercise_key',
      [req.user!.id, env]
    );
    const attemptsAll = await db.query<{
      id: number;
      exercise_key: string;
      passed: number;
      score: number;
      attempt_number: number;
      created_at: string;
    }>(
      'SELECT id, exercise_key, passed, score, attempt_number, created_at FROM pg_exercise_attempts WHERE user_id = $1 AND environment = $2 ORDER BY id DESC LIMIT 25',
      [req.user!.id, env]
    );
    const assessmentResults = await db.query<{
      id: number;
      assessment_key: string;
      score: number;
      total_points: number;
      percentage: number;
      passed: number;
      created_at: string;
    }>(
      'SELECT id, assessment_key, score, total_points, percentage, passed, created_at FROM pg_assessment_results WHERE user_id = $1 AND environment = $2 ORDER BY id DESC',
      [req.user!.id, env]
    );
    const elementProgress = await db.query<{ element_slug: string; completed: number }>(
      'SELECT element_slug, completed FROM pg_element_progress WHERE user_id = $1 AND environment = $2 AND completed = 1',
      [req.user!.id, env]
    );
    const assignments = await db.query<{ id: number; exercise_key: string; due_date: string; status: string }>(
      'SELECT id, exercise_key, due_date, status FROM pg_assignments WHERE user_id = $1 ORDER BY id DESC',
      [req.user!.id]
    );

    const totalExercises = Number(totalExercisesRow?.cnt || 0);
    const totalElements = Number(totalElementsRow?.cnt || 13);
    const completedCount = completedExercises.length;
    const completionPercentage = totalExercises > 0 ? Math.round((completedCount / totalExercises) * 100) : 0;

    res.json({
      environment: env,
      summary: {
        totalExercises,
        completedExercises: completedCount,
        completionPercentage,
        totalPointsEarned: completedExercises.reduce((s, r) => s + Number(r.score), 0),
        completedElements: elementProgress.length,
        totalElements,
        assessmentsPassed: new Set(assessmentResults.filter((a) => Number(a.passed) === 1).map((a) => a.assessment_key)).size,
      },
      completedElementSlugs: elementProgress.map((e) => e.element_slug),
      completedExerciseKeys: completedExercises.map((e) => e.exercise_key),
      recentAttempts: attemptsAll.map((a) => ({
        id: Number(a.id),
        exerciseKey: a.exercise_key,
        passed: Boolean(a.passed),
        score: Number(a.score),
        attemptNumber: Number(a.attempt_number),
        createdAt: a.created_at,
      })),
      assessmentResults: assessmentResults.map((r) => ({
        id: Number(r.id),
        assessmentKey: r.assessment_key,
        score: Number(r.score),
        totalPoints: Number(r.total_points),
        percentage: Number(r.percentage),
        passed: Boolean(r.passed),
        createdAt: r.created_at,
      })),
      assignments: assignments.map((a) => ({
        id: Number(a.id),
        exerciseKey: a.exercise_key,
        dueDate: a.due_date,
        status: a.status,
      })),
    });
  } catch (err) {
    console.error('[Progress Error]', err);
    res.status(500).json({ error: 'Failed to load student progress.' });
  }
});

playgroundRouter.post('/assignments', authenticate, requireRole('admin', 'instructor'), async (req, res) => {
  try {
    const userId = Number(req.body?.userId);
    const exerciseKey = String(req.body?.exerciseKey || '').toUpperCase();
    const dueDate = String(req.body?.dueDate || '2026-12-31');
    if (!userId || !exerciseKey) {
      res.status(400).json({ error: 'userId and exerciseKey are required.' });
      return;
    }
    await db.run(
      `INSERT INTO pg_assignments (user_id, exercise_key, assigned_by, due_date, status)
       VALUES ($1, $2, $3, $4, 'Assigned')
       ON CONFLICT (user_id, exercise_key) DO UPDATE SET due_date = EXCLUDED.due_date`,
      [userId, exerciseKey, req.user!.fullName, dueDate]
    );
    res.status(201).json({ message: 'Exercise assigned.' });
  } catch (err) {
    console.error('[Assign Exercise Error]', err);
    res.status(500).json({ error: 'Failed to assign exercise.' });
  }
});

playgroundRouter.get('/admin/reports', authenticate, requireRole('admin', 'instructor'), async (_req, res) => {
  try {
    const students = await db.query<{
      id: number;
      full_name: string;
      email: string;
      role: string;
      attempts_count: number;
      passed_count: number;
      assessments_count: number;
    }>(
      `SELECT u.id, u.full_name, u.email, u.role,
              COUNT(DISTINCT a.id) as attempts_count,
              COUNT(DISTINCT CASE WHEN a.passed = 1 THEN a.exercise_key END) as passed_count,
              COUNT(DISTINCT ar.id) as assessments_count
       FROM users u
       LEFT JOIN pg_exercise_attempts a ON a.user_id = u.id
       LEFT JOIN pg_assessment_results ar ON ar.user_id = u.id
       GROUP BY u.id, u.full_name, u.email, u.role
       ORDER BY u.id ASC`
    );
    const assessmentResults = await db.query<{
      id: number;
      user_id: number;
      full_name: string;
      assessment_key: string;
      environment: string;
      percentage: number;
      passed: number;
      created_at: string;
    }>(
      `SELECT ar.id, ar.user_id, u.full_name, ar.assessment_key, ar.environment, ar.percentage, ar.passed, ar.created_at
       FROM pg_assessment_results ar
       JOIN users u ON u.id = ar.user_id
       ORDER BY ar.id DESC LIMIT 50`
    );

    res.json({
      students: students.map((s) => ({
        id: Number(s.id),
        fullName: s.full_name,
        email: s.email,
        role: s.role,
        attemptsCount: Number(s.attempts_count),
        passedExercises: Number(s.passed_count),
        assessmentsTaken: Number(s.assessments_count),
      })),
      assessmentResults: assessmentResults.map((r) => ({
        id: Number(r.id),
        studentName: r.full_name,
        assessmentKey: r.assessment_key,
        environment: r.environment,
        percentage: Number(r.percentage),
        passed: Boolean(r.passed),
        createdAt: r.created_at,
      })),
    });
  } catch (err) {
    console.error('[Admin Playground Reports Error]', err);
    res.status(500).json({ error: 'Failed to load admin reports.' });
  }
});

// ==========================================
// 4. WISHLIST (E-COMMERCE ENHANCEMENT)
// ==========================================
playgroundRouter.get('/wishlist', authenticate, async (req, res) => {
  const env = getReqEnv(req);
  const rows = await db.query<{ product_id: number; name: string; price: number; sku: string; image_url: string; stock: number }>(
    `SELECT w.product_id, p.name, p.price, p.sku, p.image_url, p.stock
     FROM pg_wishlist w
     JOIN products p ON p.id = w.product_id
     WHERE w.user_id = $1 AND w.environment = $2
     ORDER BY w.id DESC`,
    [req.user!.id, env]
  );
  res.json({
    environment: env,
    items: rows.map((r) => ({
      productId: Number(r.product_id),
      name: r.name,
      price: Number(r.price),
      sku: r.sku,
      imageUrl: r.image_url,
      stock: Number(r.stock),
    })),
  });
});

playgroundRouter.post('/wishlist/toggle', authenticate, async (req, res) => {
  const env = getReqEnv(req);
  const productId = Number(req.body?.productId);
  if (Number.isNaN(productId)) {
    res.status(400).json({ error: 'Valid productId is required.' });
    return;
  }
  const existing = await db.get<{ id: number }>(
    'SELECT id FROM pg_wishlist WHERE user_id = $1 AND product_id = $2 AND environment = $3',
    [req.user!.id, productId, env]
  );
  if (existing) {
    await db.run('DELETE FROM pg_wishlist WHERE id = $1', [existing.id]);
    res.json({ wishlisted: false });
  } else {
    await db.run('INSERT INTO pg_wishlist (user_id, product_id, environment) VALUES ($1, $2, $3)', [
      req.user!.id,
      productId,
      env,
    ]);
    res.json({ wishlisted: true });
  }
});

// ==========================================
// 5. PRACTICE APPLICATIONS CRUD (ENV ISOLATED)
// ==========================================
playgroundRouter.get('/apps/:appName', optionalAuth, async (req, res) => {
  try {
    const env = getReqEnv(req);
    const appName = String(req.params.appName).toLowerCase();
    const envConfig = await getStoredEnvConfig(env);

    if (envConfig.apiDelayMs > 0 && req.query.simulateDelay === 'true') {
      await new Promise((r) => setTimeout(r, Math.min(envConfig.apiDelayMs, 1500)));
    }

    const rows = await db.query<{
      id: number;
      app_name: string;
      environment: string;
      record_type: string;
      title: string;
      status: string;
      data_json: string;
      created_at: string;
      updated_at: string;
    }>(
      'SELECT * FROM pg_app_records WHERE app_name = $1 AND environment = $2 ORDER BY id DESC',
      [appName, env]
    );

    res.json({
      appName,
      environment: env,
      rules: {
        bankingMaxTransferINR: envConfig.bankingMaxTransferINR,
        hrAutoApproveLeave: envConfig.hrAutoApproveLeave,
        strictBoundaryValidation: envConfig.strictBoundaryValidation,
      },
      records: rows.map((r) => ({
        id: Number(r.id),
        appName: r.app_name,
        environment: r.environment,
        recordType: r.record_type,
        title: r.title,
        status: r.status,
        data: JSON.parse(r.data_json || '{}'),
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      })),
    });
  } catch (err) {
    console.error('[Practice App List Error]', err);
    res.status(500).json({ error: 'Failed to load application records.' });
  }
});

playgroundRouter.post('/apps/:appName', optionalAuth, async (req, res) => {
  try {
    const env = getReqEnv(req);
    const appName = String(req.params.appName).toLowerCase();
    const envConfig = await getStoredEnvConfig(env);
    const { recordType = 'item', title = '', status = 'Active', data = {} } = req.body || {};

    if (!String(title).trim()) {
      res.status(400).json({ error: 'Record title is required.' });
      return;
    }

    // Environment-specific business rule enforcement for Banking transfer
    if (appName === 'banking' && recordType === 'transaction') {
      const amount = Number(data.amount || 0);
      if (Number.isNaN(amount) || amount <= 0) {
        res.status(400).json({ error: 'Transfer amount must be greater than ₹0.' });
        return;
      }
      if (amount > envConfig.bankingMaxTransferINR) {
        res.status(400).json({
          error: `${env} Limit Exceeded: Maximum transfer amount in ${env} is ₹${envConfig.bankingMaxTransferINR.toLocaleString('en-IN')}.`,
        });
        return;
      }

      const account = await db.get<{ id: number; data_json: string }>(
        "SELECT id, data_json FROM pg_app_records WHERE app_name = 'banking' AND environment = $1 AND record_type = 'account' LIMIT 1",
        [env]
      );
      if (account) {
        const accData = JSON.parse(account.data_json) as { balance: number };
        if (accData.balance < amount) {
          res.status(400).json({ error: 'Insufficient account balance for this transfer.' });
          return;
        }
        accData.balance = Number((accData.balance - amount).toFixed(2));
        await db.run('UPDATE pg_app_records SET data_json = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [
          JSON.stringify(accData),
          account.id,
        ]);
      }
    }

    // HR leave rule per environment
    let finalStatus = String(status);
    if (appName === 'hr' && recordType === 'leave' && envConfig.hrAutoApproveLeave) {
      finalStatus = 'Approved';
    }

    const ins = await db.run(
      `INSERT INTO pg_app_records (app_name, environment, record_type, title, status, data_json, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [appName, env, String(recordType), String(title).trim(), finalStatus, JSON.stringify(data), req.user?.id || null]
    );

    res.status(201).json({
      record: {
        id: ins.lastInsertRowid,
        appName,
        environment: env,
        recordType,
        title: String(title).trim(),
        status: finalStatus,
        data,
      },
    });
  } catch (err) {
    console.error('[Practice App Create Error]', err);
    res.status(500).json({ error: 'Failed to create record.' });
  }
});

playgroundRouter.put('/apps/:appName/:id', optionalAuth, async (req, res) => {
  try {
    const env = getReqEnv(req);
    const id = Number(req.params.id);
    const existing = await db.get<{ id: number; title: string; status: string; data_json: string }>(
      'SELECT id, title, status, data_json FROM pg_app_records WHERE id = $1 AND environment = $2',
      [id, env]
    );
    if (!existing) {
      res.status(404).json({ error: 'Record not found in current environment.' });
      return;
    }

    const nextTitle = req.body?.title !== undefined ? String(req.body.title) : existing.title;
    const nextStatus = req.body?.status !== undefined ? String(req.body.status) : existing.status;
    const nextData = req.body?.data !== undefined ? { ...JSON.parse(existing.data_json), ...req.body.data } : JSON.parse(existing.data_json);

    await db.run(
      'UPDATE pg_app_records SET title = $1, status = $2, data_json = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4',
      [nextTitle, nextStatus, JSON.stringify(nextData), id]
    );
    res.json({ message: 'Record updated.', status: nextStatus, data: nextData });
  } catch (err) {
    console.error('[Practice App Update Error]', err);
    res.status(500).json({ error: 'Failed to update record.' });
  }
});

playgroundRouter.delete('/apps/:appName/:id', optionalAuth, async (req, res) => {
  const env = getReqEnv(req);
  const id = Number(req.params.id);
  await db.run('DELETE FROM pg_app_records WHERE id = $1 AND environment = $2', [id, env]);
  res.json({ message: 'Record deleted.' });
});

// ==========================================
// 6. API TESTING PLAYGROUND & FILE DOWNLOADS
// ==========================================
playgroundRouter.get('/mock/items', async (req, res) => {
  const env = getReqEnv(req);
  const delayMs = Math.min(3000, Math.max(0, Number(req.query.delay || 0)));
  if (delayMs > 0) await new Promise((r) => setTimeout(r, delayMs));
  const rows = await db.query<{ id: number; title: string; status: string; data_json: string }>(
    "SELECT id, title, status, data_json FROM pg_app_records WHERE app_name = 'api_mock' AND environment = $1 ORDER BY id DESC",
    [env]
  );
  res.json({
    environment: env,
    count: rows.length,
    items: rows.map((r) => ({ id: Number(r.id), name: r.title, status: r.status, ...JSON.parse(r.data_json) })),
  });
});

playgroundRouter.post('/mock/items', async (req, res) => {
  const env = getReqEnv(req);
  const name = String(req.body?.name || '').trim();
  if (!name) {
    res.status(400).json({ error: 'Validation Error: "name" field is mandatory.', code: 'ERR_MISSING_NAME' });
    return;
  }
  const ins = await db.run(
    `INSERT INTO pg_app_records (app_name, environment, record_type, title, status, data_json)
     VALUES ('api_mock', $1, 'mock', $2, 'Active', $3)`,
    [env, name, JSON.stringify(req.body || {})]
  );
  res.status(201).json({ id: ins.lastInsertRowid, environment: env, name, payload: req.body });
});

playgroundRouter.put('/mock/items/:id', async (req, res) => {
  const env = getReqEnv(req);
  const id = Number(req.params.id);
  const name = String(req.body?.name || '').trim();
  if (!name) {
    res.status(400).json({ error: 'Validation Error: "name" is required for PUT.' });
    return;
  }
  const upd = await db.run(
    "UPDATE pg_app_records SET title = $1, data_json = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 AND app_name = 'api_mock' AND environment = $4",
    [name, JSON.stringify(req.body || {}), id, env]
  );
  if (upd.changes === 0) {
    res.status(404).json({ error: 'Mock item not found.' });
    return;
  }
  res.json({ id, environment: env, updated: true, name });
});

playgroundRouter.patch('/mock/items/:id', async (req, res) => {
  const env = getReqEnv(req);
  const id = Number(req.params.id);
  const row = await db.get<{ title: string; status: string; data_json: string }>(
    "SELECT title, status, data_json FROM pg_app_records WHERE id = $1 AND app_name = 'api_mock' AND environment = $2",
    [id, env]
  );
  if (!row) {
    res.status(404).json({ error: 'Mock item not found.' });
    return;
  }
  const merged = { ...JSON.parse(row.data_json), ...(req.body || {}) };
  await db.run('UPDATE pg_app_records SET title = $1, status = $2, data_json = $3 WHERE id = $4', [
    String(req.body?.name || row.title),
    String(req.body?.status || row.status),
    JSON.stringify(merged),
    id,
  ]);
  res.json({ id, environment: env, patched: true, item: merged });
});

playgroundRouter.delete('/mock/items/:id', async (req, res) => {
  const env = getReqEnv(req);
  const id = Number(req.params.id);
  const del = await db.run(
    "DELETE FROM pg_app_records WHERE id = $1 AND app_name = 'api_mock' AND environment = $2",
    [id, env]
  );
  if (del.changes === 0) {
    res.status(404).json({ error: 'Mock item not found.' });
    return;
  }
  res.json({ deleted: true, id });
});

playgroundRouter.all('/mock/status/:code', (req, res) => {
  const code = Math.min(599, Math.max(200, Number(req.params.code) || 200));
  res.status(code).json({
    simulatedStatus: code,
    method: req.method,
    environment: getReqEnv(req),
    message: code >= 400 ? `Simulated error response HTTP ${code}` : `Simulated success response HTTP ${code}`,
  });
});

playgroundRouter.get('/download-sample', (req, res) => {
  const type = String(req.query.type || 'txt').toLowerCase();
  const env = getReqEnv(req);
  if (type === 'json') {
    res.setHeader('Content-Disposition', `attachment; filename="rbg-playground-${env.toLowerCase()}.json"`);
    res.setHeader('Content-Type', 'application/json');
    res.send(JSON.stringify({ platform: 'RBG technologies', environment: env, sample: true, timestamp: new Date().toISOString() }, null, 2));
    return;
  }
  if (type === 'csv') {
    res.setHeader('Content-Disposition', `attachment; filename="rbg-testdata-${env.toLowerCase()}.csv"`);
    res.setHeader('Content-Type', 'text/csv');
    res.send('id,name,role,environment\n1,Aarav Sharma,customer,' + env + '\n2,Priya Nair,qa_tester,' + env + '\n');
    return;
  }
  res.setHeader('Content-Disposition', `attachment; filename="rbg-playwright-guide-${env.toLowerCase()}.txt"`);
  res.setHeader('Content-Type', 'text/plain');
  res.send(`RBG technologies Playwright Practice File\nEnvironment: ${env}\nVerify download via page.waitForEvent('download')\n`);
});

