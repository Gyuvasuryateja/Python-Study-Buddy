import { Router } from 'express';
import { getStorageMode } from '../config/db.ts';
import { studyStore } from '../repositories/studyStore.ts';

export const analyticsRoutes = Router();

analyticsRoutes.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'studybuddy-api',
    storageMode: getStorageMode(),
    geminiConfigured: Boolean(
      process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY.trim() !== '' &&
        process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    ),
    timestamp: new Date().toISOString(),
  });
});

analyticsRoutes.get('/analytics/summary', async (_req, res, next) => {
  try {
    const summary = await studyStore.getStudyAnalytics();
    res.json({ summary });
  } catch (err) {
    next(err);
  }
});
