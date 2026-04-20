-- Migration: Add Xinyu app tables
-- Conversations table
CREATE TABLE IF NOT EXISTS "Conversations" (
  "id" text PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" text NOT NULL REFERENCES "Users"("id") ON DELETE CASCADE,
  "title" text NOT NULL DEFAULT '新对话',
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

-- Messages table
CREATE TABLE IF NOT EXISTS "Messages" (
  "id" text PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "conversation_id" text NOT NULL REFERENCES "Conversations"("id") ON DELETE CASCADE,
  "user_id" text NOT NULL,
  "role" text NOT NULL,
  "content" text NOT NULL,
  "emotion_label" text,
  "emotion_score" integer,
  "created_at" timestamp DEFAULT now() NOT NULL
);

-- EmotionLogs table
CREATE TABLE IF NOT EXISTS "EmotionLogs" (
  "id" text PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" text NOT NULL REFERENCES "Users"("id") ON DELETE CASCADE,
  "emotion_label" text NOT NULL,
  "emotion_score" integer NOT NULL,
  "note" text,
  "log_date" timestamp DEFAULT now() NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL
);

-- TreeHoleLetters table
CREATE TABLE IF NOT EXISTS "TreeHoleLetters" (
  "id" text PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" text NOT NULL REFERENCES "Users"("id") ON DELETE CASCADE,
  "content" text NOT NULL,
  "ai_reply" text,
  "emotion_label" text,
  "is_read" boolean NOT NULL DEFAULT false,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "replied_at" timestamp
);

-- CareSettings table
CREATE TABLE IF NOT EXISTS "CareSettings" (
  "id" text PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" text NOT NULL UNIQUE REFERENCES "Users"("id") ON DELETE CASCADE,
  "morning_greeting_enabled" boolean NOT NULL DEFAULT true,
  "morning_greeting_time" text NOT NULL DEFAULT '08:00',
  "evening_greeting_enabled" boolean NOT NULL DEFAULT true,
  "evening_greeting_time" text NOT NULL DEFAULT '21:00',
  "voice_style" text NOT NULL DEFAULT 'neighbor_sister',
  "medication_reminder" boolean NOT NULL DEFAULT false,
  "medication_time" text DEFAULT '08:00',
  "low_mood_intervention" boolean NOT NULL DEFAULT true,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS "conversations_user_id_idx" ON "Conversations"("user_id");
CREATE INDEX IF NOT EXISTS "messages_conversation_id_idx" ON "Messages"("conversation_id");
CREATE INDEX IF NOT EXISTS "emotion_logs_user_id_idx" ON "EmotionLogs"("user_id");
CREATE INDEX IF NOT EXISTS "emotion_logs_log_date_idx" ON "EmotionLogs"("log_date");
CREATE INDEX IF NOT EXISTS "tree_hole_user_id_idx" ON "TreeHoleLetters"("user_id");
