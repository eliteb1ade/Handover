import { Hono } from 'hono';
import { authMiddleware } from '../middleware/auth';
import { getDatabase } from '../lib/db';
import { projectMembers } from '../schema/project-members';
import { handoverNotes } from '../schema/handover-notes';
import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';

const router = new Hono();
router.use('*', authMiddleware);

router.get('/:projectId/handover-notes', async (c) => {
  const db = await getDatabase();
  const user = c.get('user');
  const { projectId } = c.req.param();
  const [member] = await db.select().from(projectMembers)
    .where(and(eq(projectMembers.project_id, projectId), eq(projectMembers.user_id, user.id)))
    .limit(1);
  if (!member) return c.json({ error: 'Forbidden' }, 403);

  const list = await db.select().from(handoverNotes)
    .where(eq(handoverNotes.project_id, projectId))
    .orderBy(desc(handoverNotes.created_at));
  return c.json({ data: list });
});

const createSchema = z.object({ title: z.string().min(1).max(200), body: z.string().min(1).max(20000) });
router.post('/:projectId/handover-notes', zValidator('json', createSchema), async (c) => {
  const db = await getDatabase();
  const user = c.get('user');
  const { projectId } = c.req.param();
  const [member] = await db.select().from(projectMembers)
    .where(and(eq(projectMembers.project_id, projectId), eq(projectMembers.user_id, user.id)))
    .limit(1);
  if (!member) return c.json({ error: 'Forbidden' }, 403);
  const payload = c.req.valid('json');

  const [created] = await db.insert(handoverNotes)
    .values({ project_id: projectId, author_user_id: user.id, title: payload.title, body: payload.body })
    .returning();
  return c.json({ data: created }, 201);
});

export default router;


