import express, { type Request, type Response } from 'express';
import path from 'path';
import type { Server } from 'http';
import { getServerPort } from './server/config';
import { createRateLimiter, securityHeaders } from './server/middleware/security';
import { systemRouter } from './server/routes/system.routes';
import { authRouter } from './server/routes/auth.routes';
import { supabaseProxyRouter } from './server/routes/supabaseProxy.routes';

const app = express();
const PORT = getServerPort();

app.disable('x-powered-by');
app.use(securityHeaders);
app.use(express.json({ limit: '1mb' }));
app.use('/api', createRateLimiter(120, 60_000));

app.use('/api', systemRouter);
app.use('/api/auth', authRouter);
app.use('/api', supabaseProxyRouter);

async function startServer(): Promise<void> {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server: Server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Austen Server] Servidor executando em http://localhost:${PORT}`);
  });

  const shutdown = (signal: string) => {
    console.log(`[Austen Server] Sinal ${signal} recebido. Encerrando servidor HTTP...`);
    server.close(() => {
      console.log('[Austen Server] Servidor encerrado com sucesso.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

void startServer();
