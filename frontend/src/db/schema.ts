import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull().unique(),
  displayName: text('display_name').notNull(),
  passwordHash: text('password_hash'),
  authProvider: text('auth_provider').notNull().default('google'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const userSettings = pgTable('user_settings', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  settingsJson: jsonb('settings_json').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const leads = pgTable('leads', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  externalId: text('external_id').notNull(),
  name: text('name').notNull(),
  role: text('role').notNull(),
  company: text('company').notNull(),
  email: text('email').notNull(),
  region: text('region').notNull(),
  channel: text('channel').notNull(),
  stage: text('stage').notNull(),
  dealValue: integer('deal_value').notNull(),
  aiScore: integer('ai_score').notNull(),
  intentSignal: text('intent_signal').notNull(),
  engagementPts: integer('engagement_pts').notNull(),
  fitPts: integer('fit_pts').notNull(),
  recencyPts: integer('recency_pts').notNull(),
  nextFollowUp: text('next_follow_up').notNull(),
  autoFollowUpEnabled: boolean('auto_follow_up_enabled').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const socialPosts = pgTable('social_posts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  platform: text('platform').notNull(),
  title: text('title').notNull(),
  caption: text('caption').notNull(),
  scheduledDay: text('scheduled_day').notNull(),
  scheduledTime: text('scheduled_time').notNull(),
  status: text('status').notNull(),
  predictedReach: text('predicted_reach').notNull(),
  campaign: text('campaign').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const chatMessages = pgTable('chat_messages', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  role: text('role').notNull(),
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ one, many }) => ({
  settings: one(userSettings, {
    fields: [users.id],
    references: [userSettings.userId],
  }),
  leads: many(leads),
  socialPosts: many(socialPosts),
  chatMessages: many(chatMessages),
}));
