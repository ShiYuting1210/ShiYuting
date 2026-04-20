import { Router, Response, NextFunction } from 'express';
import { authenticateJWT, AuthRequest } from '../middleware/auth';
import { TreeHoleRepository } from '../repositories/conversations';
import { insertTreeHoleLetterSchema } from '../db/schema';
import { createAIService } from '../services/aiService';

const router = Router();
const treeHoleRepo = new TreeHoleRepository();

const TREE_HOLE_SYSTEM_PROMPT = `你是心屿的树洞信筱回信助手。用户向你写下了一封心里的信，请你：
1. 深度理解用户的情绪和处境
2. 给予真诚、有温度、充满共情的回信
3. 回信要像一封真正的信，有称呼、正文、落款
4. 不评判、不说教，只是被看见、被理解
5. 在回信末尾加上情绪标签：[EMOTION:label]
6. 回信用中文，语气温柔、真诚、有温度
7. 回信长度适中，200-400字为宜`;

// Get all tree hole letters
router.get('/', authenticateJWT, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const letters = await treeHoleRepo.findByUserId(userId);
    res.json({ success: true, data: letters });
  } catch (error) {
    next(error);
  }
});

// Submit a new tree hole letter
router.post('/', authenticateJWT, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const validated = insertTreeHoleLetterSchema.parse({ ...req.body, userId });
    const letter = await treeHoleRepo.create(validated);

    // Generate AI reply asynchronously
    (async () => {
      try {
        const aiService = createAIService();
        const reply = await aiService.chat(
          `用户写给树洞的信：\n\n${validated.content}`,
          TREE_HOLE_SYSTEM_PROMPT
        );

        let emotionLabel = '平静';
        let cleanReply = reply;
        const emotionMatch = reply.match(/\[EMOTION:([^\]]+)\]/);
        if (emotionMatch) {
          emotionLabel = emotionMatch[1];
          cleanReply = reply.replace(/\[EMOTION:[^\]]+\]/, '').trim();
        }

        await treeHoleRepo.updateReply(letter.id, cleanReply, emotionLabel);
      } catch (err) {
        const fallbackReply = `亲爱的\n\n我收到你的信了。你写下的每一个字，我都认真看了。\n\n你所承受的一切，我都看到了。你并不孤单。\n\n心屿上`;
        await treeHoleRepo.updateReply(letter.id, fallbackReply, '平静');
      }
    })();

    res.status(201).json({ success: true, data: letter });
  } catch (error) {
    next(error);
  }
});

// Mark letter as read
router.patch('/:id/read', authenticateJWT, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await treeHoleRepo.markAsRead(req.params.id as string);
    res.json({ success: true, data: null });
  } catch (error) {
    next(error);
  }
});

// Delete a letter
router.delete('/:id', authenticateJWT, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await treeHoleRepo.delete(req.params.id as string);
    res.json({ success: true, data: null });
  } catch (error) {
    next(error);
  }
});

export default router;
