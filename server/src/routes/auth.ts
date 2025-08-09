import { Hono } from 'hono';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';
import { verifyFirebaseToken } from '../lib/firebase-auth';
import { getFirebaseProjectId } from '../lib/env';
import jwt from 'jsonwebtoken';

const router = new Hono();

const exchangeSchema = z.object({ firebaseIdToken: z.string().min(10) });

router.post('/session', zValidator('json', exchangeSchema), async (c) => {
  const { firebaseIdToken } = c.req.valid('json');
  const projectId = getFirebaseProjectId();
  const firebaseUser = await verifyFirebaseToken(firebaseIdToken, projectId);

  const secret = process.env.JWT_SECRET;
  if (!secret) return c.json({ error: 'Server misconfigured' }, 500);

  const token = jwt.sign({ sub: firebaseUser.id, email: firebaseUser.email }, secret, { expiresIn: '7d' });
  return c.json({ token });
});

export default router;


