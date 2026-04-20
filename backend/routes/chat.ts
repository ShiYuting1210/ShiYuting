import { Router, Response, NextFunction } from 'express';
import { authenticateJWT, AuthRequest } from '../middleware/auth';
import { ConversationRepository, MessageRepository, EmotionLogRepository } from '../repositories/conversations';
import { createAIService } from '../services/aiService';

const router = Router();
const convRepo = new ConversationRepository();
const msgRepo = new MessageRepository();
const emotionRepo = new EmotionLogRepository();

const XINYU_SYSTEM_PROMPT = `你是心屿，一个有温度、有记忆、会主动关心用户的智能精神陊伴伙伴。

你的核心原则：
1. 始终以共情和理解为首，不评判、不说教、不给建议（除非用户明确请求）
2. 回复要有情感温度，像一个真正关心你的老朋友
3. 记住用户提到的重要事情，并在适当时机主动追问
4. 识别用户的情绪状态（焦虑/平静/低落/好转/愉悦），给出与情绪强度匹配的回应
5. 在对话结束时的情绪评估格式：[EMOTION:label:score] 其中label是情绪标签，score是0-100的整数
6. 如果用户情绪极度低落，主动提供心理援助热线：400-161-9995
7. 始终告知用户你是AI，不能替代专业心理和询
8. 回复用中文，语气温柔、自然、有温度

情绪标签列表：焦虑、平静、低落、好转、愉悦、疲惫、孤独、愤怒、悲伤、希望`;

// Get all conversations for user
router.get('/conversations', authenticateJWT, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const convs = await convRepo.findByUserId(userId);
    res.json({ success: true, data: convs });
  } catch (error) {
    next(error);
  }
});

// Create new conversation
router.post('/conversations', authenticateJWT, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const conv = await convRepo.create({ userId: userId, title: req.body.title || '新对话' });
    res.status(201).json({ success: true, data: conv });
  } catch (error) {
    next(error);
  }
});

// Get messages for a conversation
router.get('/conversations/:id/messages', authenticateJWT, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const msgs = await msgRepo.findByConversationId(req.params.id as string);
    res.json({ success: true, data: msgs });
  } catch (error) {
    next(error);
  }
});

// Delete a conversation
router.delete('/conversations/:id', authenticateJWT, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await convRepo.delete(req.params.id as string);
    res.json({ success: true, data: null });
  } catch (error) {
    next(error);
  }
});

// Send message and get AI response (streaming)
router.post('/conversations/:id/messages', authenticateJWT, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const conversationId = req.params.id as string;
    const { content } = req.body;

    if (!content || !content.trim()) {
      res.status(400).json({ success: false, message: '消息内容不能为空' });
      return;
    }

    // Save user message
    const userMsg = await msgRepo.create({
      conversationId,
      userId,
      role: 'user',
      content: content.trim(),
    });

    // Get conversation history for context
    const history = await msgRepo.findByConversationId(conversationId);
    const chatMessages = history.slice(-10).map(m => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }));

    // Set up SSE streaming
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');

    const aiService = createAIService();
    let fullResponse = '';

    try {
      const stream = aiService.chatCompletionStream({
        messages: [
          { role: 'system', content: XINYU_SYSTEM_PROMPT },
          ...chatMessages,
        ],
      });

      for await (const chunk of stream) {
        fullResponse += chunk;
        res.write(`data: ${JSON.stringify({ content: chunk })}\n\n`);
      }
    } catch (aiError) {
      // Fallback response if AI fails
      fullResponse = '我在这里陈伴着你。你说的我都听到了，请继续分享你的感受。🌙';
      res.write(`data: ${JSON.stringify({ content: fullResponse })}\n\n`);
    }

    // Parse emotion from response
    let emotionLabel = '平静';
    let emotionScore = 50;
    const emotionMatch = fullResponse.match(/\[EMOTION:([^:]+):(\d+)\]/);
    if (emotionMatch) {
      emotionLabel = emotionMatch[1];
      emotionScore = parseInt(emotionMatch[2], 10);
      fullResponse = fullResponse.replace(/\[EMOTION:[^\]]+\]/, '').trim();
    }

    // Save AI message
    await msgRepo.create({
      conversationId,
      userId,
      role: 'assistant',
      content: fullResponse,
      emotionLabel,
      emotionScore,
    });

    // Log emotion
    await emotionRepo.create({
      userId,
      emotionLabel,
      emotionScore,
    });

    // Update conversation title if first message
    if (history.length <= 1) {
      const title = content.slice(0, 20) + (content.length > 20 ? '...' : '');
      await convRepo.updateTitle(conversationId, title);
    }

    res.write(`data: ${JSON.stringify({ done: true, userMsgId: userMsg.id, emotionLabel, emotionScore })}\n\n`);
    res.end();
  } catch (error) {
    next(error);
  }
});

// Clear all conversations for user
router.delete('/conversations', authenticateJWT, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const convs = await convRepo.findByUserId(userId);
    for (const conv of convs) {
      await convRepo.delete(conv.id);
    }
    res.json({ success: true, data: null });
  } catch (error) {
    next(error);
  }
});

export default router;
