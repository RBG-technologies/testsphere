import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { db } from '../db/database.js';
import { authenticate } from '../middleware/auth.js';
import { validatePassword, validatePhone, validatePostalCode } from '../utils/validators.js';

export const profileRouter = Router();

profileRouter.get('/', authenticate, async (req, res) => {
  try {
    const user = await db.get<{ id: number; email: string; full_name: string; phone: string; role: string; created_at: string }>(
      'SELECT id, email, full_name, phone, role, created_at FROM users WHERE id = $1',
      [req.user!.id]
    );
    const addresses = await db.query(
      'SELECT * FROM addresses WHERE user_id = $1 ORDER BY is_default DESC, id DESC',
      [req.user!.id]
    );

    res.json({
      profile: {
        id: user!.id,
        email: user!.email,
        fullName: user!.full_name,
        phone: user!.phone,
        role: user!.role,
        createdAt: user!.created_at,
      },
      addresses: addresses.map((a) => ({
        id: Number(a.id),
        label: a.label,
        fullName: a.full_name,
        phone: a.phone,
        line1: a.line1,
        line2: a.line2,
        city: a.city,
        state: a.state,
        postalCode: a.postal_code,
        country: a.country,
        isDefault: Number(a.is_default) === 1,
      })),
    });
  } catch (err) {
    console.error('[Profile Get]', err);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

profileRouter.put('/', authenticate, async (req, res) => {
  try {
    const { fullName, phone } = req.body || {};
    if (!fullName || !String(fullName).trim()) {
      res.status(400).json({ error: 'Full name is required' });
      return;
    }
    if (phone) {
      const phoneCheck = await validatePhone(String(phone));
      if (!phoneCheck.valid) {
        res.status(400).json({ error: phoneCheck.error });
        return;
      }
    }

    await db.run(
      `UPDATE users SET full_name = $1, phone = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3`,
      [String(fullName).trim(), String(phone || '').trim(), req.user!.id]
    );

    res.json({
      message: 'Profile updated successfully',
      profile: {
        id: req.user!.id,
        email: req.user!.email,
        fullName: String(fullName).trim(),
        phone: String(phone || '').trim(),
        role: req.user!.role,
      },
    });
  } catch (err) {
    console.error('[Profile Update]', err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

profileRouter.put('/password', authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) {
      res.status(400).json({ error: 'Current password and new password are required' });
      return;
    }

    const user = await db.get<{ password_hash: string }>('SELECT password_hash FROM users WHERE id = $1', [
      req.user!.id,
    ]);
    const valid = user && (await bcrypt.compare(String(currentPassword), user.password_hash));
    if (!valid) {
      res.status(400).json({ error: 'Current password is incorrect' });
      return;
    }

    const passCheck = await validatePassword(String(newPassword));
    if (!passCheck.valid) {
      res.status(400).json({ error: passCheck.error });
      return;
    }

    const hash = await bcrypt.hash(String(newPassword), 10);
    await db.run('UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [
      hash,
      req.user!.id,
    ]);

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    console.error('[Change Password]', err);
    res.status(500).json({ error: 'Failed to update password' });
  }
});

profileRouter.post('/addresses', authenticate, async (req, res) => {
  try {
    const { label = 'Home', fullName, phone, line1, line2 = '', city, state, postalCode, country = 'United States', isDefault = false } =
      req.body || {};

    if (!fullName || !line1 || !city || !state) {
      res.status(400).json({ error: 'Full name, street address, city, and state are required' });
      return;
    }

    const phoneCheck = await validatePhone(String(phone || ''));
    if (!phoneCheck.valid) {
      res.status(400).json({ error: phoneCheck.error });
      return;
    }

    const postalCheck = await validatePostalCode(String(postalCode || ''));
    if (!postalCheck.valid) {
      res.status(400).json({ error: postalCheck.error });
      return;
    }

    if (isDefault) {
      await db.run('UPDATE addresses SET is_default = 0 WHERE user_id = $1', [req.user!.id]);
    }

    const ins = await db.run(
      `INSERT INTO addresses (user_id, label, full_name, phone, line1, line2, city, state, postal_code, country, is_default)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [req.user!.id, label, fullName, phone, line1, line2, city, state, postalCode, country, isDefault ? 1 : 0]
    );

    res.status(201).json({
      address: {
        id: ins.lastInsertRowid,
        label,
        fullName,
        phone,
        line1,
        line2,
        city,
        state,
        postalCode,
        country,
        isDefault: Boolean(isDefault),
      },
    });
  } catch (err) {
    console.error('[Add Address]', err);
    res.status(500).json({ error: 'Failed to save address' });
  }
});

profileRouter.delete('/addresses/:id', authenticate, async (req, res) => {
  try {
    const addressId = Number(req.params.id);
    const existing = await db.get<{ id: number }>('SELECT id FROM addresses WHERE id = $1 AND user_id = $2', [
      addressId,
      req.user!.id,
    ]);
    if (!existing) {
      res.status(404).json({ error: 'Address not found' });
      return;
    }
    await db.run('DELETE FROM addresses WHERE id = $1 AND user_id = $2', [addressId, req.user!.id]);
    res.json({ message: 'Address deleted' });
  } catch (err) {
    console.error('[Delete Address]', err);
    res.status(500).json({ error: 'Failed to delete address' });
  }
});
