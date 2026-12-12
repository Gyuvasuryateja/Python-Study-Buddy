import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { createApiRouter } from './server/app.ts';
import { connectDatabase, getStorageMode } from './server/config/db.ts';
import { env } from './server/config/env.ts';
import { loadStudyStateFromDisk } from './server/repositories/studyStore.ts';
import { seedStudyWorkspace } from './server/seed/seedStudyData.ts';

async function startServer() {
  const mode = await connectDatabase();
  if (mode === 'embedded-store') {
    loadStudyStateFromDisk();
  }
  await seedStudyWorkspace();

  const app = express();
  app.use('/api', createApiRouter());

  if (env.nodeEnv !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(env.port, '0.0.0.0', () => {
    console.log(
      `[studybuddy] Server listening on http://0.0.0.0:${env.port} (storage=${getStorageMode()}, env=${env.nodeEnv})`
    );
  });
}

startServer().catch((err) => {
  console.error('[studybuddy] Fatal startup error:', err);
  process.exit(1);
});
