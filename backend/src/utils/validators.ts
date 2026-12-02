import { isBugActive } from '../bugs/bugService.js';

export async function validateEmail(email: string): Promise<{ valid: boolean; error?: string }> {
  if (!email || typeof email !== 'string') {
    return { valid: false, error: 'Email is required' };
  }
  const trimmed = email.trim();
  const allowMissingTld = await isBugActive('val_email_missing_tld');
  if (allowMissingTld) {
    if (!/^[^\s@]+@[^\s@]+$/.test(trimmed)) {
      return { valid: false, error: 'Please enter a valid email address' };
    }
    return { valid: true };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
    return { valid: false, error: 'Please enter a valid email address (e.g. user@example.com)' };
  }
  return { valid: true };
}

export async function validatePassword(password: string): Promise<{ valid: boolean; error?: string }> {
  if (!password || typeof password !== 'string') {
    return { valid: false, error: 'Password is required' };
  }
  const allowWeak = await isBugActive('auth_weak_password_accepted');
  if (allowWeak) {
    if (password.length < 4) {
      return { valid: false, error: 'Password must be at least 4 characters' };
    }
    return { valid: true };
  }
  if (password.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters long' };
  }
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
    return { valid: false, error: 'Password must include uppercase, lowercase, and at least one number' };
  }
  return { valid: true };
}

export async function validatePhone(phone: string): Promise<{ valid: boolean; error?: string }> {
  if (!phone || typeof phone !== 'string' || !phone.trim()) {
    return { valid: false, error: 'Phone number is required' };
  }
  const allowLetters = await isBugActive('val_phone_accepts_letters');
  if (allowLetters) {
    if (phone.trim().length < 5) {
      return { valid: false, error: 'Phone number is too short' };
    }
    return { valid: true };
  }
  const cleaned = phone.trim();
  if (!/^[+\d][\d\s\-().]{6,19}$/.test(cleaned) || !/\d{7,}/.test(cleaned.replace(/\D/g, ''))) {
    return { valid: false, error: 'Please enter a valid phone number (digits only, 7-15 digits)' };
  }
  return { valid: true };
}

export async function validatePostalCode(postalCode: string): Promise<{ valid: boolean; error?: string }> {
  if (!postalCode || typeof postalCode !== 'string' || !postalCode.trim()) {
    return { valid: false, error: 'PIN code is required' };
  }
  const allowShort = await isBugActive('val_postal_code_too_short');
  if (allowShort) {
    if (postalCode.trim().length < 2) {
      return { valid: false, error: 'PIN code is too short' };
    }
    return { valid: true };
  }
  if (!/^[1-9][0-9]{5}$/.test(postalCode.trim())) {
    return { valid: false, error: 'PIN code must be a valid 6-digit Indian PIN code (e.g. 560038)' };
  }
  return { valid: true };
}
