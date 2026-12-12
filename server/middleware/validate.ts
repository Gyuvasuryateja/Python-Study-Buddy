import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import type { ZodType } from 'zod';
import { AppError } from './errorHandler.ts';

export function containsMongoOperator(value: unknown): boolean {
  if (value === null || typeof value !== 'object') {
    return false;
  }
  if (Array.isArray(value)) {
    return value.some(containsMongoOperator);
  }
  for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
    if (key.startsWith('$') || key.includes('.')) {
      return true;
    }
    if (containsMongoOperator(nested)) {
      return true;
    }
  }
  return false;
}

export function validateBody<T>(schema: ZodType<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (containsMongoOperator(req.body)) {
      next(new AppError(400, 'Invalid characters detected in request payload.', 'INVALID_INPUT'));
      return;
    }
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      next(parsed.error);
      return;
    }
    req.body = parsed.data;
    next();
  };
}

export function assertValidId(id: string, resourceLabel = 'resource'): void {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(400, `Invalid ${resourceLabel} identifier format.`, 'INVALID_ID');
  }
}

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
