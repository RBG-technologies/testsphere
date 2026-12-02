import crypto from 'node:crypto';
import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { isBugActive } from '../bugs/bugService.js';
import { config } from '../config/env.js';
import { db } from '../db/database.js';

export interface AuthUser {
  id: number;
  email: string;
  fullName: string;
  phone: string;
  role: 'admin' | 'customer' | 'qa_tester' | 'developer' | 'instructor';
}

export interface JwtPayload {
  sub: number;
  email: string;
  role: AuthUser['role'];
  jti: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
      tokenJti?: string;
    }
  }
}

export type AuthenticatedRequest = Request;

export async function issueSessionToken(
  user: { id: number; email: string; role: AuthUser['role'] },
  rememberMe = false
): Promise<{ token: string; expiresAt: string; jti: string }> {
  const jti = crypto.randomUUID();
  const ignoreRememberMe = await isBugActive('auth_remember_me_ignored');
  const ttlMinutes = rememberMe && !ignoreRememberMe ? 60 * 24 * 7 : config.sessionTimeoutMinutes;
  const expiresAtDate = new Date(Date.now() + ttlMinutes * 60_000);
  const expiresAt = expiresAtDate.toISOString();

  await db.run(
    `INSERT INTO sessions (token_jti, user_id, remember_me, expires_at, revoked) VALUES ($1, $2, $3, $4, 0)`,
    [jti, user.id, rememberMe ? 1 : 0, expiresAt]
  );

  const token = jwt.sign(
    { sub: user.id, email: user.email, role: user.role, jti } satisfies JwtPayload,
    config.jwtSecret,
    { expiresIn: ttlMinutes * 60 }
  );

  return { token, expiresAt, jti };
}

async function resolveUserFromHeader(authHeader?: string): Promise<{ user: AuthUser; jti: string } | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, config.jwtSecret) as unknown as JwtPayload;
    const session = await db.get<{ revoked: number; expires_at: string }>(
      'SELECT revoked, expires_at FROM sessions WHERE token_jti = $1',
      [decoded.jti]
    );
    if (!session) return null;

    const skipRevokedCheck = await isBugActive('auth_logout_session_active');
    if (Number(session.revoked) === 1 && !skipRevokedCheck) {
      return null;
    }
    if (new Date(session.expires_at).getTime() <= Date.now()) {
      return null;
    }

    const row = await db.get<{
      id: number;
      email: string;
      full_name: string;
      phone: string;
      role: AuthUser['role'];
    }>('SELECT id, email, full_name, phone, role FROM users WHERE id = $1', [decoded.sub]);
    if (!row) return null;

    return {
      user: {
        id: row.id,
        email: row.email,
        fullName: row.full_name,
        phone: row.phone,
        role: row.role,
      },
      jti: decoded.jti,
    };
  } catch {
    return null;
  }
}

export async function authenticate(req: Request, res: Response, next: NextFunction): Promise<void> {
  const resolved = await resolveUserFromHeader(req.headers.authorization);
  if (!resolved) {
    res.status(401).json({ error: 'Unauthorized: valid session token required' });
    return;
  }
  req.user = resolved.user;
  req.tokenJti = resolved.jti;
  next();
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const resolved = await resolveUserFromHeader(req.headers.authorization);
  if (resolved) {
    req.user = resolved.user;
    req.tokenJti = resolved.jti;
  }
  next();
}

export function requireRole(...roles: AuthUser['role'][]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Forbidden: insufficient permissions' });
      return;
    }
    next();
  };
}
