import { Router, type Request, type Response } from 'express';

export const systemRouter = Router();

systemRouter.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', mode: 'standalone-demo' });
});

systemRouter.get('/config', (_req: Request, res: Response) => {
  res.json({
    supabaseUrl: '',
    supabaseAnonKey: '',
    mode: 'standalone-demo',
  });
});
