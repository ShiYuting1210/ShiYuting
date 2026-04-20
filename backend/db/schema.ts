import { pgTable, text, timestamp, integer, boolean } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';

// ============================================
// Users Table
// ============================================
export const users = pgTable('Users', {
  id: text('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`)
    .notNull(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users, {
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const updateUserSchema = insertUserSchema.partial();

export const loginUserSchema = insertUserSchema.pick({
  email: true,
  password: true,
});

export const signupUserSchema = insertUserSchema
  .extend({
    confirmPassword: z
      .string()
      .min(6, 'Confirm password must be at least 6 characters'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type LoginUserInput = z.infer<typeof loginUserSchema>;
export type SignupUserInput = z.infer<typeof signupUserSchema>;

// ============================================
// Uploads Table
// ============================================
export const uploads = pgTable('Uploads', {
  id: text('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`)
    .notNull(),
  fileName: text('file_name').notNull(),
  fileSize: integer('file_size').notNull(),
  fileType: text('file_type').notNull(),
  s3Key: text('s3_key').notNull(),
  s3Url: text('s3_url').notNull(),
  uploadId: text('upload_id'),
  status: text('status').notNull().default('pending'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const insertUploadSchema = createInsertSchema(uploads, {
  fileName: z.string().min(1, 'File name is required'),
  fileSize: z.number().int().positive('File size must be positive'),
  fileType: z.string().min(1, 'File type is required'),
  s3Key: z.string().min(1, 'S3 key is required'),
  s3Url: z.string().url('Invalid S3 URL'),
  uploadId: z.string().optional(),
  status: z.enum(['pending', 'uploading', 'completed', 'failed']).optional(),
});

export const updateUploadSchema = insertUploadSchema.partial();

export type Upload = typeof uploads.$inferSelect;
export type InsertUpload = typeof uploads.$inferInsert;

// ============================================
// Conversations Table
// ============================================
export const conversations = pgTable('Conversations', {
  id: text('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`)
    .notNull(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: text('title').notNull().default('新对话'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const insertConversationSchema = createInsertSchema(conversations, {
  userId: z.string().min(1),
  title: z.string().min(1).optional(),
});

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = typeof conversations.$inferInsert;

// ============================================
// Messages Table
// ============================================
export const messages = pgTable('Messages', {
  id: text('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`)
    .notNull(),
  conversationId: text('conversation_id').notNull().references(() => conversations.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull(),
  role: text('role').notNull(), // 'user' | 'assistant'
  content: text('content').notNull(),
  emotionLabel: text('emotion_label'), // detected emotion
  emotionScore: integer('emotion_score'), // 0-100
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const insertMessageSchema = createInsertSchema(messages, {
  conversationId: z.string().min(1),
  userId: z.string().min(1),
  role: z.enum(['user', 'assistant']),
  content: z.string().min(1),
  emotionLabel: z.string().optional(),
  emotionScore: z.number().int().min(0).max(100).optional(),
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

// ============================================
// Emotion Logs Table
// ============================================
export const emotionLogs = pgTable('EmotionLogs', {
  id: text('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`)
    .notNull(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  emotionLabel: text('emotion_label').notNull(), // 焦虑/平静/低落/好转/愉悦
  emotionScore: integer('emotion_score').notNull(), // 0-100
  note: text('note'),
  logDate: timestamp('log_date').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const insertEmotionLogSchema = createInsertSchema(emotionLogs, {
  userId: z.string().min(1),
  emotionLabel: z.string().min(1),
  emotionScore: z.number().int().min(0).max(100),
  note: z.string().optional(),
});

export type EmotionLog = typeof emotionLogs.$inferSelect;
export type InsertEmotionLog = typeof emotionLogs.$inferInsert;

// ============================================
// Tree Hole Letters Table
// ============================================
export const treeHoleLetters = pgTable('TreeHoleLetters', {
  id: text('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`)
    .notNull(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  content: text('content').notNull(),
  aiReply: text('ai_reply'),
  emotionLabel: text('emotion_label'),
  isRead: boolean('is_read').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  repliedAt: timestamp('replied_at'),
});

export const insertTreeHoleLetterSchema = createInsertSchema(treeHoleLetters, {
  content: z.string().min(1, '请写下你想说的话'),
});

export type TreeHoleLetter = typeof treeHoleLetters.$inferSelect;
export type InsertTreeHoleLetter = typeof treeHoleLetters.$inferInsert;

// ============================================
// Care Settings Table
// ============================================
export const careSettings = pgTable('CareSettings', {
  id: text('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`)
    .notNull(),
  userId: text('user_id').notNull().unique().references(() => users.id, { onDelete: 'cascade' }),
  morningGreetingEnabled: boolean('morning_greeting_enabled').notNull().default(true),
  morningGreetingTime: text('morning_greeting_time').notNull().default('08:00'),
  eveningGreetingEnabled: boolean('evening_greeting_enabled').notNull().default(true),
  eveningGreetingTime: text('evening_greeting_time').notNull().default('21:00'),
  voiceStyle: text('voice_style').notNull().default('neighbor_sister'), // neighbor_sister | wise_grandpa | energetic_girl
  medicationReminder: boolean('medication_reminder').notNull().default(false),
  medicationTime: text('medication_time').default('08:00'),
  lowMoodIntervention: boolean('low_mood_intervention').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const insertCareSettingsSchema = createInsertSchema(careSettings, {
  morningGreetingTime: z.string().optional(),
  eveningGreetingTime: z.string().optional(),
  voiceStyle: z.enum(['neighbor_sister', 'wise_grandpa', 'energetic_girl']).optional(),
  medicationTime: z.string().optional(),
});

export const updateCareSettingsSchema = insertCareSettingsSchema.partial();

export type CareSetting = typeof careSettings.$inferSelect;
export type InsertCareSetting = typeof careSettings.$inferInsert;
