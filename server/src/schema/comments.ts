import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const comments = pgTable('comments', {
  id: uuid('id').primaryKey().defaultRandom(),
  project_id: uuid('project_id').notNull(),
  author_user_id: text('author_user_id').notNull(),
  body: text('body').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
});

export type Comment = typeof comments.$inferSelect;
export type NewComment = typeof comments.$inferInsert;


