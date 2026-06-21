import { Router, Response, NextFunction } from 'express';
import { authenticateJWT, AuthRequest } from '../middleware/auth';
import { EmotionRecordRepository } from '../repositories/conversations';
import { insertEmotionRecordSchema } from '../db/schema';

const router = Router();
const emotionRepo = new EmotionRecordRepository();

// Get emotion logs for user
router.get('/', authenticateJWT, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const limit = parseInt(req.query.limit as string || '30', 10);
    const logs = await emotionRepo.findByUserId(userId, limit);
    res.json({ success: true, data: logs });
  } catch (error) {
    next(error);
  }
});

// Get weekly emotion logs
router.get('/weekly', authenticateJWT, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const logs = await emotionRepo.findWeeklyByUserId(userId);
    res.json({ success: true, data: logs });
  } catch (error) {
    next(error);
  }
});

// Manually log emotion
router.post('/', authenticateJWT, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const validated = insertEmotionRecordSchema.parse({ ...req.body, userId });
    const log = await emotionRepo.create(validated);
    res.status(201).json({ success: true, data: log });
  } catch (error) {
    next(error);
  }
});

export default router;
