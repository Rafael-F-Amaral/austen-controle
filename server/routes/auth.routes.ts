import { Router, type Request, type Response } from 'express';
import { getContingencyPasswords } from '../config';

export const authRouter = Router();

const LOGS_DEMO_PASSWORDS = new Set(['123456', '12345678', 'admin123', 'austen2026']);

authRouter.post('/login', async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as { email?: string; password?: string };
  const email = String(body.email || 'supervisor@austen.local').trim().toLowerCase();
  const role = email.includes('apontamento') ? 'colaboradora' : 'admin';

  res.json({
    user: {
      id: `demo-user-${email.replace(/[^a-z0-9]/g, '')}`,
      email,
      role,
      created_at: new Date().toISOString(),
    },
  });
});

authRouter.post('/verify-supervisor-password', async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as { password?: string; email?: string };
  const cleanPass = String(body.password || '').trim();
  const contingencyPasswords = getContingencyPasswords();

  if (contingencyPasswords.includes(cleanPass)) {
    res.json({ valid: true, email: body.email || 'supervisor@austen.local' });
    return;
  }

  res.json({ valid: false });
});

authRouter.post('/verify-logs-password', async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as { password?: string };
  const cleanPass = String(body.password || '').trim();
  if (!cleanPass) {
    res.json({ valid: false, error: 'Informe a senha de acesso.' });
    return;
  }

  if (LOGS_DEMO_PASSWORDS.has(cleanPass)) {
    res.json({ valid: true, email: 'admin@austen.local' });
    return;
  }

  res.json({ valid: false, error: 'Acesso negado: senha inválida para o modo demonstração (use 123456).' });
});
