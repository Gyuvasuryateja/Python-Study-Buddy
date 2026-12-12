import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, signAuthToken, type AuthenticatedRequest } from '../middleware/auth.ts';
import { AppError } from '../middleware/errorHandler.ts';
import { validateBody } from '../middleware/validate.ts';
import { hashPassword, USER_ROLES, verifyPassword } from '../models/User.ts';
import { studyStore } from '../repositories/studyStore.ts';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(80),
  email: z.string().trim().email('Please provide a valid email address.'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(128, 'Password is too long.'),
  role: z.enum(USER_ROLES).optional().default('Intermediate Python Developer'),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export const authRoutes = Router();

authRoutes.post('/register', validateBody(registerSchema), async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body as z.infer<typeof registerSchema>;
    const existing = await studyStore.findUserByEmail(email);
    if (existing) {
      throw new AppError(409, 'An account with this email already exists.', 'EMAIL_IN_USE');
    }

    const { salt, hash } = hashPassword(password);
    const user = await studyStore.createUser({
      name,
      email,
      role,
      passwordHash: hash,
      passwordSalt: salt,
    });

    const token = signAuthToken(user);
    res.status(201).json({ token, user });
  } catch (err) {
    next(err);
  }
});

authRoutes.post('/login', validateBody(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body as z.infer<typeof loginSchema>;
    const userRecord = await studyStore.findUserByEmail(email);
    if (!userRecord || !verifyPassword(password, userRecord.passwordSalt, userRecord.passwordHash)) {
      throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
    }

    const user = {
      id: userRecord.id,
      name: userRecord.name,
      email: userRecord.email,
      role: userRecord.role,
      createdAt: userRecord.createdAt,
    };

    const token = signAuthToken(user);
    res.json({ token, user });
  } catch (err) {
    next(err);
  }
});

authRoutes.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({ user: req.user });
});
