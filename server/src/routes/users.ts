import { Hono } from 'hono';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';
import { authMiddleware } from '../middleware/auth';
import { getDatabase } from '../lib/db';
import { users } from '../schema/users';
import { eq } from 'drizzle-orm';

const router = new Hono();

// Sign up with role (stores role on user profile metadata table later; simple for now)
const signupSchema = z.object({ role: z.enum(['client', 'freelancer']) });

router.post('/signup', authMiddleware, zValidator('json', signupSchema), async (c) => {
  const { role } = c.req.valid('json');
  const db = await getDatabase();
  const user = c.get('user');

  // For MVP, store role in display_name field prefix; in real app, add user_roles table
  await db.update(users)
    .set({ display_name: (user.display_name ?? '').startsWith('role:') ? `role:${role}` : `role:${role}` })
    .where(eq(users.id, user.id));

  return c.json({ data: { id: user.id, role } });
});

router.get('/me', authMiddleware, async (c) => {
  const user = c.get('user');
  return c.json({ data: user });
});

export default router;


