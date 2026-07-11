import { describe, expect, it } from 'vitest';
import i18n from '../i18n/config';
import { loginSchema, noteSchema, resetPasswordSchema } from './schemas';

const t = i18n.t.bind(i18n);

describe('loginSchema', () => {
  it('rejects an invalid email', () => {
    const result = loginSchema(t).safeParse({ email: 'not-an-email', password: 'x' });
    expect(result.success).toBe(false);
  });

  it('accepts a valid login payload', () => {
    const result = loginSchema(t).safeParse({ email: 'a@b.com', password: 'secret' });
    expect(result.success).toBe(true);
  });
});

describe('resetPasswordSchema', () => {
  it('rejects mismatched passwords', () => {
    const result = resetPasswordSchema(t).safeParse({
      newPassword: 'password1',
      confirmPassword: 'password2',
    });
    expect(result.success).toBe(false);
  });

  it('accepts matching passwords', () => {
    const result = resetPasswordSchema(t).safeParse({
      newPassword: 'password1',
      confirmPassword: 'password1',
    });
    expect(result.success).toBe(true);
  });
});

describe('noteSchema', () => {
  it('rejects an empty title', () => {
    const result = noteSchema(t).safeParse({ title: '', content: 'body' });
    expect(result.success).toBe(false);
  });

  it('rejects a title over 255 characters', () => {
    const result = noteSchema(t).safeParse({ title: 'x'.repeat(256), content: 'body' });
    expect(result.success).toBe(false);
  });
});
