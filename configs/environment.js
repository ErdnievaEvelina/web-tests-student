import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const envPath = fileURLToPath(new URL('../.env', import.meta.url));

if (existsSync(envPath)) {
  const envFile = readFileSync(envPath, 'utf-8');
  envFile.split(/\r?\n/).forEach((line) => {
    if (line.trim().startsWith('#') || !line.trim()) return;
    const [key, ...valueParts] = line.split('=');
    if (key && valueParts.length > 0) {
      process.env[key.trim()] = valueParts.join('=').trim().replace(/^["']|["']$/g, '');
    }
  });
}

export const baseURL = process.env.BASE_URL ?? 'https://testboard.avito.com';
export const apiURL = `${baseURL}/api/v1`;

const url = new URL(baseURL);
if (!['http:', 'https:'].includes(url.protocol)) {
  throw new Error('BASE_URL должен использовать http или https');
}

export function loadCredentials() {
  const email = process.env.E2E_USER_EMAIL?.trim();
  const password = process.env.E2E_USER_PASSWORD;

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password) {
    throw new Error('Заполните E2E_USER_EMAIL и E2E_USER_PASSWORD учебного продавца в .env');
  }
  return { email, password };
}