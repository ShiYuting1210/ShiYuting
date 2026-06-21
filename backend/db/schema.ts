import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';

function generateId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// ============================================
// Users Table
// ============================================
export const users = sqliteTable('Users', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => generateId())
    .notNull(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  phone: text('phone'),
  password: text('password').notNull(),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertUserSchema = createInsertSchema(users, {
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().regex(/^1[3-9]\d{9}$/, '请输入有效的手机号码').optional(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const updateUserSchema = insertUserSchema.partial();

export const loginUserSchema = z.object({
  loginId: z.string().min(1, '请输入邮箱或手机号'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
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
export const uploads = sqliteTable('Uploads', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => generateId())
    .notNull(),
  fileName: text('file_name').notNull(),
  fileSize: integer('file_size').notNull(),
  fileType: text('file_type').notNull(),
  s3Key: text('s3_key').notNull(),
  s3Url: text('s3_url').notNull(),
  uploadId: text('upload_id'),
  status: text('status').notNull().default('pending'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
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
export const conversations = sqliteTable('Conversations', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => generateId())
    .notNull(),
  userId: text('user_id').notNull(),
  title: text('title').notNull().default('新对话'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertConversationSchema = createInsertSchema(conversations, {
  userId: z.string().min(1),
  title: z.string().min(1).optional(),
});

export const updateConversationSchema = insertConversationSchema.partial();

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = typeof conversations.$inferInsert;

// ============================================
// Messages Table
// ============================================
export const messages = sqliteTable('Messages', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => generateId())
    .notNull(),
  conversationId: text('conversation_id').notNull(),
  role: text('role').notNull(),
  content: text('content').notNull(),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertMessageSchema = createInsertSchema(messages, {
  conversationId: z.string().min(1),
  role: z.enum(['user', 'assistant']),
  content: z.string().min(1),
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

// ============================================
// Tree Hole Letters Table
// ============================================
export const treeHoleLetters = sqliteTable('TreeHoleLetters', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => generateId())
    .notNull(),
  userId: text('user_id').notNull(),
  content: text('content').notNull(),
  reply: text('reply'),
  emotionTag: text('emotion_tag'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertTreeHoleLetterSchema = createInsertSchema(treeHoleLetters, {
  userId: z.string().min(1),
  content: z.string().min(1),
  reply: z.string().optional(),
  emotionTag: z.string().optional(),
});

export type TreeHoleLetter = typeof treeHoleLetters.$inferSelect;
export type InsertTreeHoleLetter = typeof treeHoleLetters.$inferInsert;

// ============================================
// Emotion Records Table
// ============================================
export const emotionRecords = sqliteTable('EmotionRecords', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => generateId())
    .notNull(),
  userId: text('user_id').notNull(),
  emotion: text('emotion').notNull(),
  intensity: integer('intensity').notNull(),
  note: text('note'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertEmotionRecordSchema = createInsertSchema(emotionRecords, {
  userId: z.string().min(1),
  emotion: z.string().min(1),
  intensity: z.number().int().min(1).max(10),
  note: z.string().optional(),
});

export type EmotionRecord = typeof emotionRecords.$inferSelect;
export type InsertEmotionRecord = typeof emotionRecords.$inferInsert;

// ============================================
// Care Settings Table
// ============================================
export const careSettings = sqliteTable('CareSettings', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => generateId())
    .notNull(),
  userId: text('user_id').notNull().unique(),
  morningGreetingTime: text('morning_greeting_time').default('08:00'),
  eveningGreetingTime: text('evening_greeting_time').default('21:00'),
  voiceStyle: text('voice_style').default('neighbor_sister'),
  medicationTime: text('medication_time').default('08:00'),
  lowMoodIntervention: integer('low_mood_intervention').notNull().default(1),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertCareSettingsSchema = createInsertSchema(careSettings, {
  userId: z.string().min(1),
  morningGreetingTime: z.string().optional(),
  eveningGreetingTime: z.string().optional(),
  voiceStyle: z.enum(['neighbor_sister', 'wise_grandpa', 'energetic_girl']).optional(),
  medicationTime: z.string().optional(),
  lowMoodIntervention: z.number().optional(),
});

export const updateCareSettingsSchema = insertCareSettingsSchema.partial();

export type CareSetting = typeof careSettings.$inferSelect;
export type InsertCareSetting = typeof careSettings.$inferInsert;

// ============================================
// Password Reset Tokens Table
// ============================================
export const passwordResetTokens = sqliteTable('PasswordResetTokens', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => generateId())
    .notNull(),
  userId: text('user_id').notNull(),
  token: text('token').notNull().unique(),
  expiresAt: text('expires_at').notNull(),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertPasswordResetTokenSchema = createInsertSchema(passwordResetTokens, {
  userId: z.string().min(1),
  token: z.string().min(1),
  expiresAt: z.string(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  password: z.string().min(6, '密码至少6个字符'),
  confirmPassword: z.string().min(6, '确认密码至少6个字符'),
}).refine((data) => data.password === data.confirmPassword, {
  message: '两次输入的密码不一致',
  path: ['confirmPassword'],
});

export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;
export type InsertPasswordResetToken = typeof passwordResetTokens.$inferInsert;