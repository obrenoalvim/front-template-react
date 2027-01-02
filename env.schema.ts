import { z } from 'zod';

export const envSchema = z.object({
  VITE_API_URL: z.url().default('http://localhost:8082'),
  VITE_SITE_URL: z.url().default('http://localhost:5173'),
});
