import { Router, Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { UserRepository } from '../repositories/users';
import { signupUserSchema, forgotPasswordSchema, resetPasswordSchema, passwordResetTokens } from '../db/schema';
import { db } from '../db';
import { eq, and, gt } from 'drizzle-orm';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { JWT_CONFIG, AUTH_ERRORS } from '../config/constants';
import { AppError } from '../middleware/errorHandler';
import { authenticateLocal, authenticateJWT } from '../middleware/auth';
import { AuthRequest } from '../middleware/auth';
import { sendEmail } from '../services/emailService';

const router = Router();
const userRepo = new UserRepository();

// Signup route
const signupHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const validatedData = signupUserSchema.parse(req.body);

    const existingUser = await userRepo.findByEmail(validatedData.email);
    if (existingUser) {
      throw new AppError(AUTH_ERRORS.EMAIL_ALREADY_EXISTS, 400);
    }

    const user = await userRepo.create({
      email: validatedData.email,
      password: validatedData.password,
      name: validatedData.name,
      phone: validatedData.phone,
    });

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      data: {
        message: 'Signup successful',
        token,
        user: sanitizeUser(user),
      },
    });
  } catch (error) {
    next(error);
  }
};

// Login route
const loginHandler = (req: Request, res: Response) => {
  const user = (req as AuthRequest).user!;
  const token = generateToken(user);

  res.json({
    success: true,
    data: {
      message: 'Login successful',
      token,
      user: sanitizeUser(user),
    },
  });
};

// Get current user
const getCurrentUser = (req: Request, res: Response) => {
  const user = (req as AuthRequest).user!;
  res.json({
    success: true,
    data: {
      user: sanitizeUser(user),
    },
  });
};

// Helper functions
const generateToken = (user: any) => {
  const jwtSecret = JWT_CONFIG.SECRET || JWT_CONFIG.FALLBACK_SECRET;
  return jwt.sign({ userId: user.id, email: user.email }, jwtSecret, {
    expiresIn: JWT_CONFIG.EXPIRES_IN,
  });
};

const sanitizeUser = (user: any) => ({
  id: user.id,
  email: user.email,
  name: user.name,
});

const FORGOT_PASSWORD_TOKEN_EXPIRY_HOURS = 1;

const forgotPasswordHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const validatedData = forgotPasswordSchema.parse(req.body);
    const user = await userRepo.findByEmail(validatedData.email);

    if (user) {
      const token = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + FORGOT_PASSWORD_TOKEN_EXPIRY_HOURS * 60 * 60 * 1000).toISOString();

      await db.insert(passwordResetTokens).values({
        userId: user.id,
        token,
        expiresAt,
      });

      const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${token}`;
      
      if (process.env.NODE_ENV === 'development') {
        console.log('========================================');
        console.log('【开发模式】密码重置链接（有效期1小时）：');
        console.log(resetUrl);
        console.log('========================================');
      } else {
        const html = `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #7C6FCD;">重置密码</h2>
            <p>您好，${user.name}：</p>
            <p>您收到了这封邮件，因为有人请求重置您的心屿账号密码。</p>
            <p>请点击下面的链接来重置您的密码：</p>
            <p><a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background: linear-gradient(135deg, #7C6FCD, #C084A8); color: white; text-decoration: none; border-radius: 8px;">重置密码</a></p>
            <p>或者复制以下链接到浏览器打开：</p>
            <p style="word-break: break-all; color: #666;">${resetUrl}</p>
            <p style="color: #999; font-size: 12px;">此链接将在 ${FORGOT_PASSWORD_TOKEN_EXPIRY_HOURS} 小时后过期。如果这不是您本人操作，请忽略此邮件。</p>
          </div>
        `;

        await sendEmail({
          to: user.email,
          subject: '心屿 - 重置密码',
          html,
        });
      }
    }

    res.json({
      success: true,
      message: '如果该邮箱已注册，我们会发送一封重置密码的邮件给您',
    });
  } catch (error) {
    next(error);
  }
};

const resetPasswordHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const validatedData = resetPasswordSchema.parse(req.body);

    const resetToken = await db
      .select()
      .from(passwordResetTokens)
      .where(eq(passwordResetTokens.token, validatedData.token))
      .limit(1);

    if (resetToken.length === 0) {
      throw new AppError('无效或已过期的重置链接', 400);
    }

    const tokenRecord = resetToken[0];
    if (new Date(tokenRecord.expiresAt) < new Date()) {
      throw new AppError('链接已过期，请重新申请重置密码', 400);
    }

    const hashedPassword = await bcrypt.hash(validatedData.password, 10);

    await userRepo.updatePassword(tokenRecord.userId, hashedPassword);

    await db.delete(passwordResetTokens).where(eq(passwordResetTokens.token, validatedData.token));

    res.json({
      success: true,
      message: '密码重置成功，请使用新密码登录',
    });
  } catch (error) {
    next(error);
  }
};

// Routes
router.post('/signup', signupHandler);
router.post('/login', authenticateLocal, loginHandler);
router.get('/me', authenticateJWT, getCurrentUser);
router.post('/forgot-password', forgotPasswordHandler);
router.post('/reset-password', resetPasswordHandler);

export default router;
