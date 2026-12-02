import { Router } from 'express';
import { config } from '../config/env.js';
import { db } from '../db/database.js';
import { authenticate, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

export const DEFECT_STATUSES = [
  'New',
  'Open',
  'Assigned',
  'In Progress',
  'Fixed',
  'Ready for QA',
  'Retest Passed',
  'Retest Failed',
  'Closed',
] as const;

router.get('/', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const statusFilter = String(req.query.status || '').trim();
    const envFilter = String(req.query.environment || '').trim();

    const where: string[] = [];
    const params: unknown[] = [];

    if (statusFilter && statusFilter !== 'all') {
      params.push(statusFilter);
      where.push(`status = $${params.length}`);
    }
    if (envFilter && envFilter !== 'all') {
      params.push(envFilter.toUpperCase());
      where.push(`environment = $${params.length}`);
    }

    const sql = `SELECT * FROM defect_reports ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY id DESC`;
    const rows = await db.query(sql, params);

    res.status(200).json({
      defects: rows.map((d) => ({
        id: Number(d.id),
        defectKey: d.defect_key,
        linkedBugId: d.linked_bug_id,
        title: d.title,
        environment: d.environment,
        module: d.module,
        preconditions: d.preconditions,
        stepsToReproduce: d.steps_to_reproduce,
        expectedResult: d.expected_result,
        actualResult: d.actual_result,
        severity: d.severity,
        priority: d.priority,
        screenshotUrl: d.screenshot_url,
        status: d.status,
        reporterId: Number(d.reporter_id),
        reporterName: d.reporter_name,
        assigneeName: d.assignee_name,
        developerNotes: d.developer_notes,
        qaNotes: d.qa_notes,
        createdAt: d.created_at,
        updatedAt: d.updated_at,
      })),
    });
  } catch (err) {
    console.error('[List Defects Error]', err);
    res.status(500).json({ error: 'Failed to load defect reports.' });
  }
});

router.post('/', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const body = req.body || {};
    const title = String(body.title || '').trim();
    const environment = String(body.environment || config.appEnv).toUpperCase();
    const moduleName = String(body.module || '').trim();
    const preconditions = String(body.preconditions || '').trim();
    const stepsToReproduce = String(body.stepsToReproduce || '').trim();
    const expectedResult = String(body.expectedResult || '').trim();
    const actualResult = String(body.actualResult || '').trim();
    const severity = String(body.severity || 'Medium');
    const priority = String(body.priority || 'P2');
    const screenshotUrl = String(body.screenshotUrl || '').trim();
    const linkedBugId = body.linkedBugId ? String(body.linkedBugId).trim().toUpperCase() : null;

    if (!title || !moduleName || !stepsToReproduce || !expectedResult || !actualResult) {
      res.status(400).json({
        error: 'Title, module, steps to reproduce, expected result, and actual result are required.',
      });
      return;
    }

    const defectKey = `DEF-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-3)}`;

    const result = await db.run(
      `INSERT INTO defect_reports (
        defect_key, linked_bug_id, title, environment, module, preconditions, steps_to_reproduce,
        expected_result, actual_result, severity, priority, screenshot_url, status,
        reporter_id, reporter_name, assignee_name
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'New',$13,$14,'Unassigned')`,
      [
        defectKey,
        linkedBugId,
        title,
        environment,
        moduleName,
        preconditions,
        stepsToReproduce,
        expectedResult,
        actualResult,
        severity,
        priority,
        screenshotUrl,
        req.user!.id,
        req.user!.fullName,
      ]
    );

    res.status(201).json({
      message: 'Defect report created.',
      id: result.lastInsertRowid,
      defectKey,
    });
  } catch (err) {
    console.error('[Create Defect Error]', err);
    res.status(500).json({ error: 'Failed to create defect report.' });
  }
});

router.put('/:id', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await db.get<Record<string, unknown>>('SELECT * FROM defect_reports WHERE id = $1', [id]);
    if (!existing) {
      res.status(404).json({ error: 'Defect report not found.' });
      return;
    }

    const status = req.body?.status ? String(req.body.status) : String(existing.status);
    if (!DEFECT_STATUSES.includes(status as (typeof DEFECT_STATUSES)[number])) {
      res.status(400).json({ error: `Invalid defect status. Allowed: ${DEFECT_STATUSES.join(', ')}` });
      return;
    }

    const assigneeName =
      req.body?.assigneeName !== undefined ? String(req.body.assigneeName) : String(existing.assignee_name);
    const developerNotes =
      req.body?.developerNotes !== undefined ? String(req.body.developerNotes) : String(existing.developer_notes);
    const qaNotes = req.body?.qaNotes !== undefined ? String(req.body.qaNotes) : String(existing.qa_notes);
    const linkedBugId =
      req.body?.linkedBugId !== undefined
        ? (req.body.linkedBugId ? String(req.body.linkedBugId).toUpperCase() : null)
        : (existing.linked_bug_id as string | null);

    await db.run(
      `UPDATE defect_reports
       SET status = $1, assignee_name = $2, developer_notes = $3, qa_notes = $4, linked_bug_id = $5, updated_at = CURRENT_TIMESTAMP
       WHERE id = $6`,
      [status, assigneeName, developerNotes, qaNotes, linkedBugId, id]
    );

    // If a Developer or Instructor marks a linked defect as Fixed or Ready for QA, simulate fixing the underlying bug if linked
    if (
      linkedBugId &&
      ['Fixed', 'Ready for QA'].includes(status) &&
      ['developer', 'instructor', 'admin'].includes(req.user!.role)
    ) {
      await db.run('UPDATE bugs SET fixed = 1, enabled = 0, updated_at = CURRENT_TIMESTAMP WHERE bug_id = $1', [
        linkedBugId,
      ]);
    }
    if (
      linkedBugId &&
      status === 'Retest Failed' &&
      ['qa_tester', 'instructor', 'admin'].includes(req.user!.role)
    ) {
      await db.run('UPDATE bugs SET fixed = 0, enabled = 1, updated_at = CURRENT_TIMESTAMP WHERE bug_id = $1', [
        linkedBugId,
      ]);
    }

    res.status(200).json({ message: 'Defect report updated.', status });
  } catch (err) {
    console.error('[Update Defect Error]', err);
    res.status(500).json({ error: 'Failed to update defect report.' });
  }
});

export default router;

