import { Request, Response, NextFunction } from 'express';
import { auth } from '../firebase';

declare global {
  namespace Express {
    interface Request {
      uid?: string;
      token?: admin.auth.DecodedIdToken | null;
    }
  }
}

export async function verifyAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.header('Authorization') || '';
  const match = header.match(/^Bearer (.+)$/);
  if (!match) return res.status(401).json({ error: 'Missing token' });
  const idToken = match[1];
  try {
    const decoded = await auth.verifyIdToken(idToken);
    req.uid = decoded.uid;
    req.token = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}
