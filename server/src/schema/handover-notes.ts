import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const handoverNotes = pgTable('handover_notes', {
  id: uuid('id').primaryKey().defaultRandom(),
  project_id: uuid('project_id').notNull(),
  author_user_id: text('author_user_id').notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

export type HandoverNote = typeof handoverNotes.$inferSelect;
export type NewHandoverNote = typeof handoverNotes.$inferInsert;


