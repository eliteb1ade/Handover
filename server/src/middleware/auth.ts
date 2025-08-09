import { MiddlewareHandler } from 'hono';
import { verifyFirebaseToken } from '../lib/firebase-auth';
import { getDatabase } from '../lib/db';
import { eq } from 'drizzle-orm';
import { User, users } from '../schema/users';
import { getFirebaseProjectId, getDatabaseUrl } from '../lib/env';
import jwt from 'jsonwebtoken';

declare module 'hono' {
  interface ContextVariableMap {
    user: User;
  }
}

export const authMiddleware: MiddlewareHandler = async (c, next) => {
  try {
    const authHeader = c.req.header('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const token = authHeader.split('Bearer ')[1];

    // Support Firebase ID tokens and our own JWT sessions (if implemented later)
    let userId: string | null = null;
    let email: string | undefined;

    // Try verifying as Firebase token
    try {
      const firebaseProjectId = getFirebaseProjectId();
      const firebaseUser = await verifyFirebaseToken(token, firebaseProjectId);
      userId = firebaseUser.id;
      email = firebaseUser.email;
    } catch (_e) {
      // Fallback: verify as server-issued JWT (optional)
      try {
        const secret = process.env.JWT_SECRET;
        if (!secret) throw new Error('Missing JWT_SECRET');
        const decoded = jwt.verify(token, secret) as { sub: string; email?: string };
        userId = decoded.sub;
        email = decoded.email;
      } catch {
        return c.json({ error: 'Unauthorized' }, 401);
      }
    }

    const databaseUrl = getDatabaseUrl();
    const db = await getDatabase(databaseUrl);

    // Upsert: insert if not exists, do nothing if exists
    await db.insert(users)
      .values({
        id: userId!,
        email: email!,
        display_name: null,
        photo_url: null,
      })
      .onConflictDoNothing();

    // Get the user (either just created or already existing)
    const [user] = await db.select()
      .from(users)
      .where(eq(users.id, userId!))
      .limit(1);

    if (!user) {
      throw new Error('Failed to create or retrieve user');
    }

    c.set('user', user);
    await next();
  } catch (error) {
    console.error('Auth error:', error);
    return c.json({ error: 'Unauthorized' }, 401);
  }
}; 