import { Hono } from 'hono';
import { authMiddleware } from '../middleware/auth';
import { getDatabase } from '../lib/db';
import { projectMembers } from '../schema/project-members';
import { comments } from '../schema/comments';
import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';

const router = new Hono();
router.use('*', authMiddleware);

router.get('/:projectId/comments', async (c) => {
  const db = await getDatabase();
  const user = c.get('user');
  const { projectId } = c.req.param();
  const [member] = await db.select().from(projectMembers)
    .where(and(eq(projectMembers.project_id, projectId), eq(projectMembers.user_id, user.id)))
    .limit(1);
  if (!member) return c.json({ error: 'Forbidden' }, 403);

  const list = await db.select().from(comments)
    .where(eq(comments.project_id, projectId))
    .orderBy(desc(comments.created_at));
  return c.json({ data: list });
});

const createSchema = z.object({ body: z.string().min(1).max(5000) });
router.post('/:projectId/comments', zValidator('json', createSchema), async (c) => {
  const db = await getDatabase();
  const user = c.get('user');
  const { projectId } = c.req.param();
  const [member] = await db.select().from(projectMembers)
    .where(and(eq(projectMembers.project_id, projectId), eq(projectMembers.user_id, user.id)))
    .limit(1);
  if (!member) return c.json({ error: 'Forbidden' }, 403);
  const payload = c.req.valid('json');

  const [created] = await db.insert(comments)
    .values({ project_id: projectId, author_user_id: user.id, body: payload.body })
    .returning();
  return c.json({ data: created }, 201);
});

export default router;


