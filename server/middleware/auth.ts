import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.ts';
import { studyStore, type PublicUser } from '../repositories/studyStore.ts';
import { AppError } from './errorHandler.ts';

export interface AuthenticatedRequest extends Request {
  user?: PublicUser;
}

interface JwtClaims {
  sub: string;
  email: string;
}

export function signAuthToken(user: PublicUser): string {
  return jwt.sign({ sub: user.id, email: user.email } satisfies JwtClaims, env.jwtSecret, {
    expiresIn: '12h',
  });
}

export async function requireAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      next(new AppError(401, 'Authentication required. Please sign in to continue.', 'UNAUTHORIZED'));
      return;
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      next(new AppError(401, 'Missing authentication token.', 'UNAUTHORIZED'));
      return;
    }

    let decoded: JwtClaims;
    try {
      decoded = jwt.verify(token, env.jwtSecret) as JwtClaims;
    } catch {
      next(new AppError(401, 'Session token is invalid or expired.', 'INVALID_TOKEN'));
      return;
    }

    const user = await studyStore.findUserById(decoded.sub);
    if (!user) {
      next(new AppError(401, 'Authenticated user account no longer exists.', 'UNAUTHORIZED'));
      return;
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export async function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      next();
      return;
    }
    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      next();
      return;
    }
    const decoded = jwt.verify(token, env.jwtSecret) as JwtClaims;
    const user = await studyStore.findUserById(decoded.sub);
    if (user) {
      req.user = user;
    }
    next();
  } catch {
    next();
  }
}
