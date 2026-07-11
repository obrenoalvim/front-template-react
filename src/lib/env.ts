import { z } from 'zod';

const schema = z.object({
  VITE_API_URL: z.url().default('http://localhost:8082'),
  VITE_SITE_URL: z.url().default('http://localhost:5173'),
});

export const env = schema.parse(import.meta.env);
