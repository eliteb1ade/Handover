import { Hono } from 'hono';
import { authMiddleware } from '../middleware/auth';
import { getDatabase } from '../lib/db';
import { files } from '../schema/files';
import { projectMembers } from '../schema/project-members';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';
import path from 'path';
import fs from 'fs-extra';
import { randomUUID } from 'crypto';

const router = new Hono();
router.use('*', authMiddleware);

router.get('/:projectId/files', async (c) => {
  const db = await getDatabase();
  const user = c.get('user');
  const { projectId } = c.req.param();

  const [member] = await db.select().from(projectMembers)
    .where(and(eq(projectMembers.project_id, projectId), eq(projectMembers.user_id, user.id)))
    .limit(1);
  if (!member) return c.json({ error: 'Forbidden' }, 403);

  const list = await db.select().from(files).where(eq(files.project_id, projectId));
  return c.json({ data: list });
});

router.post('/:projectId/files', async (c) => {
  const db = await getDatabase();
  const user = c.get('user');
  const { projectId } = c.req.param();

  const [member] = await db.select().from(projectMembers)
    .where(and(eq(projectMembers.project_id, projectId), eq(projectMembers.user_id, user.id)))
    .limit(1);
  if (!member) return c.json({ error: 'Forbidden' }, 403);

  // Local storage in dev
  const uploadRoot = process.env.STORAGE_LOCAL_DIR || path.resolve(process.cwd(), '../../data/uploads');
  const dir = path.join(uploadRoot, projectId);
  await fs.ensureDir(dir);

  const formData = await c.req.formData();
  const file = formData.get('file') as unknown as File | null;
  if (!file) return c.json({ error: 'No file uploaded' }, 400);

  const safeName = (file.name || 'upload').replace(/[^a-zA-Z0-9_.-]/g, '_');
  const key = `${projectId}/${randomUUID()}-${safeName}`;
  const dest = path.join(uploadRoot, key);
  const arrayBuffer = await file.arrayBuffer();
  await fs.outputFile(dest, Buffer.from(arrayBuffer));

  const [row] = await db.insert(files).values({
    project_id: projectId,
    uploader_user_id: user.id,
    name: safeName,
    mime_type: (file as any).type || 'application/octet-stream',
    size_bytes: (file as any).size || 0,
    storage_key: key,
    url: `/uploads/${key}`,
  }).returning();

  return c.json({ data: row }, 201);
});

router.delete('/:projectId/files/:fileId', async (c) => {
  const db = await getDatabase();
  const user = c.get('user');
  const { projectId, fileId } = c.req.param();

  const [member] = await db.select().from(projectMembers)
    .where(and(eq(projectMembers.project_id, projectId), eq(projectMembers.user_id, user.id)))
    .limit(1);
  if (!member) return c.json({ error: 'Forbidden' }, 403);

  const [row] = await db.select().from(files).where(and(eq(files.id, fileId), eq(files.project_id, projectId))).limit(1);
  if (!row) return c.json({ error: 'Not found' }, 404);

  const uploadRoot = process.env.STORAGE_LOCAL_DIR || path.resolve(process.cwd(), '../../data/uploads');
  const dest = path.join(uploadRoot, row.storage_key);
  try { await fs.remove(dest); } catch {}
  await db.delete(files).where(eq(files.id, fileId));
  return c.json({ data: true });
});

export default router;


