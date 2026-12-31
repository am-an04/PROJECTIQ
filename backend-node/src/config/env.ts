import { randomBytes } from 'node:crypto';
import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const envSchema = z.object({
  PORT: z.string().default('5000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  MONGO_URI: z.string().default('mongodb://127.0.0.1:27017/projectiq'),
  JWT_SECRET: z.string().optional(),
  JWT_REFRESH_SECRET: z.string().optional(),
  JWT_EXPIRES_IN: z.string().default('1d'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  ML_SERVICE_URL: z.string().default('http://127.0.0.1:8000'),
  REDIS_URL: z.string().optional().default('redis://127.0.0.1:6379'),
  CORS_ORIGIN: z.string().default('http://localhost:5173,http://127.0.0.1:5173'),
  SERVE_WEB: z.enum(['true', 'false']).default('false'),
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(0),
});

const parseEnv = () => {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    console.error('Invalid environment variables:', result.error.flatten().fieldErrors);
    throw new Error('Environment configuration validation failed');
  }
  const config = result.data;
  const production = config.NODE_ENV === 'production';
  const origins = config.CORS_ORIGIN.split(',').map((s) => s.trim());
  if (
    origins.some((s) => {
      try {
        const u = new URL(s);
        return u.origin !== s || !['http:', 'https:'].includes(u.protocol);
      } catch {
        return true;
      }
    }) ||
    (production && !process.env.CORS_ORIGIN)
  )
    throw new Error('Configure explicit CORS_ORIGIN values without paths');
  const secret = (value?: string) => {
    if (!value && !production) return randomBytes(48).toString('hex');
    if (!value || value.trim().length < 32 || value.startsWith('super_secret_projectiq_'))
      throw new Error('Configure independent JWT secrets of at least 32 characters');
    return value;
  };
  const JWT_SECRET = secret(config.JWT_SECRET),
    JWT_REFRESH_SECRET = secret(config.JWT_REFRESH_SECRET);
  if (JWT_SECRET === JWT_REFRESH_SECRET) throw new Error('JWT secrets must differ');
  if (production && !process.env.MONGO_URI?.trim()) throw new Error('Production requires MONGO_URI');
  return { ...config, JWT_SECRET, JWT_REFRESH_SECRET, origins };
};

export const env = parseEnv();
