import { pgTable, text, timestamp, uuid, primaryKey } from 'drizzle-orm/pg-core';

export const projectMembers = pgTable('project_members', {
  project_id: uuid('project_id').notNull(),
  user_id: text('user_id').notNull(),
  role: text('role').notNull(), // owner | collaborator | client
  added_at: timestamp('added_at').defaultNow().notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.project_id, t.user_id] })
}));

export type ProjectMember = typeof projectMembers.$inferSelect;
export type NewProjectMember = typeof projectMembers.$inferInsert;


