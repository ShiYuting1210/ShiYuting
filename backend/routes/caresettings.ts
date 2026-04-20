import { Router, Response, NextFunction } from 'express';
import { authenticateJWT, AuthRequest } from '../middleware/auth';
import { CareSettingsRepository } from '../repositories/conversations';
import { updateCareSettingsSchema } from '../db/schema';

const router = Router();
const careRepo = new CareSettingsRepository();

// Get care settings
router.get('/', authenticateJWT, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    let settings = await careRepo.findByUserId(userId);
    if (!settings) {
      settings = await careRepo.upsert(userId, {});
    }
    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
});

// Update care settings
router.put('/', authenticateJWT, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const validated = updateCareSettingsSchema.parse(req.body);
    const settings = await careRepo.upsert(userId, validated);
    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
});

export default router;
