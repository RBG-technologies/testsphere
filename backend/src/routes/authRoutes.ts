import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { isBugActive } from '../bugs/bugService.js';
import { db } from '../db/database.js';
import { authenticate, issueSessionToken } from '../middleware/auth.js';
import { validateEmail, validatePassword } from '../utils/validators.js';

export const authRouter = Router();

interface UserRow {
  id: number;
  email: string;
  password_hash: string;
  full_name: string;
  phone: string;
  role: 'admin' | 'customer' | 'qa_tester' | 'developer' | 'instructor';
  failed_attempts: number;
  locked_until: string | null;
}

authRouter.post('/register', async (req, res) => {
  try {
    const { email, password, fullName, phone = '' } = req.body || {};

    if (!fullName || typeof fullName !== 'string' || !fullName.trim()) {
      res.status(400).json({ error: 'Full name is required' });
      return;
    }

    const emailCheck = await validateEmail(email);
    if (!emailCheck.valid) {
      res.status(400).json({ error: emailCheck.error });
      return;
    }

    const passwordCheck = await validatePassword(password);
    if (!passwordCheck.valid) {
      res.status(400).json({ error: passwordCheck.error });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await db.get<{ id: number }>('SELECT id FROM users WHERE LOWER(email) = $1', [normalizedEmail]);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await db.run(
      `INSERT INTO users (email, password_hash, full_name, phone, role) VALUES ($1, $2, $3, $4, 'customer')`,
      [normalizedEmail, passwordHash, fullName.trim(), String(phone || '').trim()]
    );

    const user = {
      id: result.lastInsertRowid,
      email: normalizedEmail,
      fullName: fullName.trim(),
      phone: String(phone || '').trim(),
      role: 'customer' as const,
    };

    const { token, expiresAt } = await issueSessionToken(user, false);
    res.status(201).json({ token, expiresAt, user });
  } catch (err) {
    console.error('[Auth Register]', err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

authRouter.post('/login', async (req, res) => {
  try {
    const { email, password, rememberMe = false } = req.body || {};
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await db.get<UserRow>('SELECT * FROM users WHERE LOWER(email) = $1', [normalizedEmail]);
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    if (user.locked_until && new Date(user.locked_until).getTime() > Date.now()) {
      res.status(429).json({ error: 'Account temporarily locked due to multiple failed login attempts. Try again later.' });
      return;
    }

    const magicBypassActive = await isBugActive('auth_magic_password_bypass');
    const isMagicBypass = magicBypassActive && password === 'bypass123';
    const passwordMatches = isMagicBypass || (await bcrypt.compare(String(password), user.password_hash));

    if (!passwordMatches) {
      const nextAttempts = Number(user.failed_attempts || 0) + 1;
      const lockedUntil = nextAttempts >= 5 ? new Date(Date.now() + 5 * 60_000).toISOString() : null;
      await db.run(
        `UPDATE users SET failed_attempts = $1, locked_until = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3`,
        [nextAttempts, lockedUntil, user.id]
      );
      if (lockedUntil) {
        res.status(429).json({ error: 'Too many failed login attempts. Account locked for 5 minutes.' });
        return;
      }
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    await db.run(
      `UPDATE users SET failed_attempts = 0, locked_until = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
      [user.id]
    );

    const authUser = {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      phone: user.phone,
      role: user.role,
    };

    const { token, expiresAt } = await issueSessionToken(authUser, Boolean(rememberMe));
    res.json({ token, expiresAt, user: authUser });
  } catch (err) {
    console.error('[Auth Login]', err);
    res.status(500).json({ error: 'Login failed' });
  }
});

authRouter.post('/logout', authenticate, async (req, res) => {
  try {
    const skipRevoke = await isBugActive('auth_logout_session_active');
    if (!skipRevoke && req.tokenJti) {
      await db.run('UPDATE sessions SET revoked = 1 WHERE token_jti = $1', [req.tokenJti]);
    }
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    console.error('[Auth Logout]', err);
    res.status(500).json({ error: 'Logout failed' });
  }
});

authRouter.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email || typeof email !== 'string') {
      res.status(400).json({ error: 'Email is required' });
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    const user = await db.get<{ id: number }>('SELECT id FROM users WHERE LOWER(email) = $1', [normalizedEmail]);
    if (!user) {
      // Return generic success for security, without resetToken
      res.json({ message: 'If that email exists in our system, a password reset token has been generated.' });
      return;
    }

    const token = `RST-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const expiresAt = new Date(Date.now() + 30 * 60_000).toISOString();
    await db.run(
      `INSERT INTO password_resets (user_id, token, expires_at, used) VALUES ($1, $2, $3, 0)`,
      [user.id, token, expiresAt]
    );

    res.json({
      message: 'Password reset token generated (simulated email preview for QA testing).',
      resetToken: token,
      expiresAt,
    });
  } catch (err) {
    console.error('[Auth Forgot Password]', err);
    res.status(500).json({ error: 'Failed to generate reset token' });
  }
});

authRouter.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body || {};
    if (!token || !newPassword) {
      res.status(400).json({ error: 'Reset token and new password are required' });
      return;
    }

    const passwordCheck = await validatePassword(newPassword);
    if (!passwordCheck.valid) {
      res.status(400).json({ error: passwordCheck.error });
      return;
    }

    const resetRow = await db.get<{ id: number; user_id: number; expires_at: string; used: number }>(
      'SELECT * FROM password_resets WHERE token = $1',
      [String(token).trim()]
    );
    if (!resetRow || Number(resetRow.used) === 1 || new Date(resetRow.expires_at).getTime() < Date.now()) {
      res.status(400).json({ error: 'Invalid or expired password reset token' });
      return;
    }

    const hash = await bcrypt.hash(String(newPassword), 10);
    await db.run('UPDATE users SET password_hash = $1, failed_attempts = 0, locked_until = NULL WHERE id = $2', [
      hash,
      resetRow.user_id,
    ]);
    await db.run('UPDATE password_resets SET used = 1 WHERE id = $1', [resetRow.id]);

    res.json({ message: 'Password has been reset successfully. You can now log in.' });
  } catch (err) {
    console.error('[Auth Reset Password]', err);
    res.status(500).json({ error: 'Password reset failed' });
  }
});

authRouter.get('/me', authenticate, (req, res) => {
  res.json({ user: req.user });
});
