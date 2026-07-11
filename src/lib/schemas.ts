import { z } from 'zod';
import type { TFunction } from 'i18next';

// Schema factories take `t` so validation messages come back in the current locale.

const email = (t: TFunction) => z.email(t('validation_email'));
const password = (t: TFunction) => z.string().min(8, t('validation_min_length', { min: 8 }));
const requiredString = (t: TFunction) => z.string().min(1, t('validation_required'));

export const loginSchema = (t: TFunction) =>
  z.object({ email: email(t), password: requiredString(t) });
export type LoginValues = z.infer<ReturnType<typeof loginSchema>>;

export const registerSchema = (t: TFunction) =>
  z.object({ email: email(t), password: password(t) });
export type RegisterValues = z.infer<ReturnType<typeof registerSchema>>;

export const forgotPasswordSchema = (t: TFunction) => z.object({ email: email(t) });
export type ForgotPasswordValues = z.infer<ReturnType<typeof forgotPasswordSchema>>;

export const resetPasswordSchema = (t: TFunction) =>
  z
    .object({
      newPassword: password(t),
      confirmPassword: requiredString(t),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      error: t('validation_passwords_must_match'),
      path: ['confirmPassword'],
    });
export type ResetPasswordValues = z.infer<ReturnType<typeof resetPasswordSchema>>;

export const changePasswordSchema = (t: TFunction) =>
  z
    .object({
      currentPassword: requiredString(t),
      newPassword: password(t),
      confirmPassword: requiredString(t),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      error: t('validation_passwords_must_match'),
      path: ['confirmPassword'],
    });
export type ChangePasswordValues = z.infer<ReturnType<typeof changePasswordSchema>>;

export const noteSchema = (t: TFunction) =>
  z.object({
    title: requiredString(t).max(255),
    content: requiredString(t),
  });
export type NoteValues = z.infer<ReturnType<typeof noteSchema>>;
