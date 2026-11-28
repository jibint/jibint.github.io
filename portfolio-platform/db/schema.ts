import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
export const portfolio = sqliteTable('portfolio', { id:text('id').primaryKey(), draft:text('draft').notNull(), published:text('published').notNull(), version:integer('version').notNull().default(1), updatedAt:integer('updated_at').notNull() });
export const messages = sqliteTable('messages', { id:text('id').primaryKey(), name:text('name').notNull(), email:text('email').notNull(), service:text('service').notNull(), message:text('message').notNull(), ipHash:text('ip_hash').notNull(), status:text('status').notNull().default('new'), createdAt:integer('created_at').notNull() });
export const owner = sqliteTable('owner', { id:integer('id').primaryKey(), userId:text('user_id').notNull(), email:text('email').notNull() });
export const audit = sqliteTable('audit', { id:text('id').primaryKey(), action:text('action').notNull(), userId:text('user_id').notNull(), createdAt:integer('created_at').notNull() });
