import { db } from '../db';
import {
  conversations, messages, emotionLogs, treeHoleLetters, careSettings,
  InsertConversation, InsertMessage, InsertEmotionLog, InsertTreeHoleLetter, InsertCareSetting,
  insertConversationSchema, insertMessageSchema, insertEmotionLogSchema,
  insertTreeHoleLetterSchema, insertCareSettingsSchema, updateCareSettingsSchema,
} from '../db/schema';
import { eq, desc, and, gte, lte } from 'drizzle-orm';
import { z } from 'zod';

type CreateConversationInput = z.infer<typeof insertConversationSchema>;
type CreateMessageInput = z.infer<typeof insertMessageSchema>;
type CreateEmotionLogInput = z.infer<typeof insertEmotionLogSchema>;
type CreateTreeHoleInput = z.infer<typeof insertTreeHoleLetterSchema>;
type CreateCareSettingsInput = z.infer<typeof insertCareSettingsSchema>;
type UpdateCareSettingsInput = z.infer<typeof updateCareSettingsSchema>;

export class ConversationRepository {
  async create(data: CreateConversationInput) {
    const [conv] = await db.insert(conversations).values(data as InsertConversation).returning();
    return conv;
  }

  async findByUserId(userId: string) {
    return db.select().from(conversations)
      .where(eq(conversations.userId, userId))
      .orderBy(desc(conversations.updatedAt));
  }

  async findById(id: string) {
    const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
    return conv;
  }

  async updateTitle(id: string, title: string) {
    const [conv] = await db.update(conversations)
      .set({ title, updatedAt: new Date() })
      .where(eq(conversations.id, id))
      .returning();
    return conv;
  }

  async delete(id: string) {
    const result = await db.delete(conversations).where(eq(conversations.id, id)).returning();
    return result.length > 0;
  }
}

export class MessageRepository {
  async create(data: CreateMessageInput) {
    const [msg] = await db.insert(messages).values(data as InsertMessage).returning();
    return msg;
  }

  async findByConversationId(conversationId: string) {
    return db.select().from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.createdAt);
  }

  async deleteByConversationId(conversationId: string) {
    await db.delete(messages).where(eq(messages.conversationId, conversationId));
  }
}

export class EmotionLogRepository {
  async create(data: CreateEmotionLogInput) {
    const [log] = await db.insert(emotionLogs).values(data as InsertEmotionLog).returning();
    return log;
  }

  async findByUserId(userId: string, limit = 30) {
    return db.select().from(emotionLogs)
      .where(eq(emotionLogs.userId, userId))
      .orderBy(desc(emotionLogs.logDate))
      .limit(limit);
  }

  async findWeeklyByUserId(userId: string) {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return db.select().from(emotionLogs)
      .where(and(
        eq(emotionLogs.userId, userId),
        gte(emotionLogs.logDate, sevenDaysAgo)
      ))
      .orderBy(emotionLogs.logDate);
  }
}

export class TreeHoleRepository {
  async create(data: CreateTreeHoleInput) {
    const [letter] = await db.insert(treeHoleLetters).values(data as InsertTreeHoleLetter).returning();
    return letter;
  }

  async findByUserId(userId: string) {
    return db.select().from(treeHoleLetters)
      .where(eq(treeHoleLetters.userId, userId))
      .orderBy(desc(treeHoleLetters.createdAt));
  }

  async updateReply(id: string, aiReply: string, emotionLabel: string) {
    const [letter] = await db.update(treeHoleLetters)
      .set({ aiReply, emotionLabel, repliedAt: new Date() })
      .where(eq(treeHoleLetters.id, id))
      .returning();
    return letter;
  }

  async markAsRead(id: string) {
    await db.update(treeHoleLetters).set({ isRead: true }).where(eq(treeHoleLetters.id, id));
  }

  async delete(id: string) {
    const result = await db.delete(treeHoleLetters).where(eq(treeHoleLetters.id, id)).returning();
    return result.length > 0;
  }
}

export class CareSettingsRepository {
  async findByUserId(userId: string) {
    const [settings] = await db.select().from(careSettings).where(eq(careSettings.userId, userId));
    return settings;
  }

  async upsert(userId: string, data: UpdateCareSettingsInput) {
    const existing = await this.findByUserId(userId);
    if (existing) {
      const [updated] = await db.update(careSettings)
        .set({ ...data, updatedAt: new Date() } as Partial<InsertCareSetting>)
        .where(eq(careSettings.userId, userId))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(careSettings)
        .values({ userId, ...data } as InsertCareSetting)
        .returning();
      return created;
    }
  }
}
