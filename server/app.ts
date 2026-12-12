import cors from 'cors';
import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.ts';
import { analyticsRoutes } from './routes/analyticsRoutes.ts';
import { authRoutes } from './routes/authRoutes.ts';
import { noteRoutes } from './routes/noteRoutes.ts';
import { quizRoutes } from './routes/quizRoutes.ts';

export function createApiRouter(): express.Router {
  const api = express.Router();

  api.use(
    cors({
      origin: (origin, callback) => {
        callback(null, origin || true);
      },
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  api.use(express.json({ limit: '512kb' }));

  api.use('/auth', authRoutes);
  api.use('/notes', noteRoutes);
  api.use('/quizzes', quizRoutes);
  api.use('/', analyticsRoutes);

  api.use(notFoundHandler);
  api.use(errorHandler);

  return api;
}

export function createExpressApp(): express.Express {
  const app = express();
  app.use('/api', createApiRouter());
  return app;
}
