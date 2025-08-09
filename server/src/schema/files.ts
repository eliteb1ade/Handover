import { pgTable, text, timestamp, uuid, integer } from 'drizzle-orm/pg-core';

export const files = pgTable('files', {
  id: uuid('id').primaryKey().defaultRandom(),
  project_id: uuid('project_id').notNull(),
  uploader_user_id: text('uploader_user_id').notNull(),
  name: text('name').notNull(),
  mime_type: text('mime_type').notNull(),
  size_bytes: integer('size_bytes').notNull(),
  storage_key: text('storage_key').notNull(),
  url: text('url'),
  created_at: timestamp('created_at').defaultNow().notNull(),
});

export type FileRow = typeof files.$inferSelect;
export type NewFileRow = typeof files.$inferInsert;


