import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(__dirname, '../../database.sqlite');
const sqlite = new Database(dbPath);

const db = drizzle(sqlite);

// Create tables
const createUsersTable = `
CREATE TABLE IF NOT EXISTS Users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  password TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`;

const createUploadsTable = `
CREATE TABLE IF NOT EXISTS Uploads (
  id TEXT PRIMARY KEY,
  file_name TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  file_type TEXT NOT NULL,
  s3_key TEXT NOT NULL,
  s3_url TEXT NOT NULL,
  upload_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`;

const createConversationsTable = `
CREATE TABLE IF NOT EXISTS Conversations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT '新对话',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`;

const createMessagesTable = `
CREATE TABLE IF NOT EXISTS Messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`;

const createTreeHoleLettersTable = `
CREATE TABLE IF NOT EXISTS TreeHoleLetters (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  content TEXT NOT NULL,
  reply TEXT,
  emotion_tag TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`;

const createEmotionRecordsTable = `
CREATE TABLE IF NOT EXISTS EmotionRecords (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  emotion TEXT NOT NULL,
  intensity INTEGER NOT NULL,
  note TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`;

const createCareSettingsTable = `
CREATE TABLE IF NOT EXISTS CareSettings (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE,
  morning_greeting_time TEXT DEFAULT '08:00',
  evening_greeting_time TEXT DEFAULT '21:00',
  voice_style TEXT DEFAULT 'neighbor_sister',
  medication_time TEXT DEFAULT '08:00',
  low_mood_intervention INTEGER NOT NULL DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`;

const createPasswordResetTokensTable = `
CREATE TABLE IF NOT EXISTS PasswordResetTokens (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  token TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`;

// Execute all create statements
sqlite.exec(createUsersTable);
sqlite.exec(createUploadsTable);
sqlite.exec(createConversationsTable);
sqlite.exec(createMessagesTable);
sqlite.exec(createTreeHoleLettersTable);
sqlite.exec(createEmotionRecordsTable);
sqlite.exec(createCareSettingsTable);
sqlite.exec(createPasswordResetTokensTable);

console.log('所有数据库表已创建成功！');
process.exit(0);