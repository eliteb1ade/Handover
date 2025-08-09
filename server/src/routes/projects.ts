import { Hono } from 'hono';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';
import { authMiddleware } from '../middleware/auth';
import { getDatabase } from '../lib/db';
import { projects } from '../schema/projects';
import { projectMembers } from '../schema/project-members';
import { and, desc, eq } from 'drizzle-orm';

const router = new Hono();

router.use('*', authMiddleware);

router.get('/', async (c) => {
  const db = await getDatabase();
  const user = c.get('user');
  const result = await db
    .select()
    .from(projects)
    .leftJoin(projectMembers, eq(projectMembers.project_id, projects.id))
    .where(eq(projectMembers.user_id, user.id))
    .orderBy(desc(projects.created_at));

  const data = result.map((r: any) => r.projects);
  return c.json({ data });
});

const createProjectSchema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().max(2000).optional(),
});

router.post('/', zValidator('json', createProjectSchema), async (c) => {
  const db = await getDatabase();
  const user = c.get('user');
  const payload = c.req.valid('json');

  // Simple role gating: only freelancers can create projects
  const role = (user.display_name || '').startsWith('role:') ? (user.display_name!.split(':')[1]) : 'client';
  if (role !== 'freelancer') {
    return c.json({ error: 'Only freelancers can create projects' }, 403);
  }

  const [created] = await db.insert(projects)
    .values({ name: payload.name, description: payload.description ?? null, owner_user_id: user.id })
    .returning();

  // Add owner membership
  await db.insert(projectMembers)
    .values({ project_id: created.id, user_id: user.id, role: 'owner' })
    .onConflictDoNothing();

  return c.json({ data: created }, 201);
});

router.get('/:projectId', async (c) => {
  const db = await getDatabase();
  const user = c.get('user');
  const { projectId } = c.req.param();

  const [member] = await db.select().from(projectMembers)
    .where(and(eq(projectMembers.project_id, projectId), eq(projectMembers.user_id, user.id)))
    .limit(1);
  if (!member) return c.json({ error: 'Forbidden' }, 403);

  const [proj] = await db.select().from(projects).where(eq(projects.id, projectId)).limit(1);
  if (!proj) return c.json({ error: 'Not found' }, 404);
  return c.json({ data: proj });
});

const updateProjectSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  description: z.string().max(2000).optional(),
  status: z.enum(['active', 'archived']).optional(),
});

router.patch('/:projectId', zValidator('json', updateProjectSchema), async (c) => {
  const db = await getDatabase();
  const user = c.get('user');
  const { projectId } = c.req.param();
  const [proj] = await db.select().from(projects).where(eq(projects.id, projectId)).limit(1);
  if (!proj) return c.json({ error: 'Not found' }, 404);
  if (proj.owner_user_id !== user.id) return c.json({ error: 'Forbidden' }, 403);

  const payload = c.req.valid('json');
  const [updated] = await db.update(projects).set({
    name: payload.name ?? proj.name,
    description: payload.description ?? proj.description,
    status: payload.status ?? proj.status,
  }).where(eq(projects.id, projectId)).returning();
  return c.json({ data: updated });
});

router.delete('/:projectId', async (c) => {
  const db = await getDatabase();
  const user = c.get('user');
  const { projectId } = c.req.param();
  const [proj] = await db.select().from(projects).where(eq(projects.id, projectId)).limit(1);
  if (!proj) return c.json({ error: 'Not found' }, 404);
  if (proj.owner_user_id !== user.id) return c.json({ error: 'Forbidden' }, 403);
  await db.delete(projects).where(eq(projects.id, projectId));
  return c.json({ data: true });
});

export default router;


