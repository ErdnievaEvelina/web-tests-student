import { fileURLToPath } from 'node:url';
import { existsSync, readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
const testImagePath = fileURLToPath(new URL('../assets/test-photo.png', import.meta.url));

export function getTestImagePath() {
  if (!existsSync(testImagePath)) {
    throw new Error(`Не найден тестовый файл: ${testImagePath}`);
  }
  return testImagePath;
}

export function readTestImage() {
  return readFileSync(getTestImagePath());
}

export function uniqueName(prefix = 'Объявление') {
  return `${prefix} ${randomUUID().slice(0, 8)}`;
}

export function uniqueDescription() {
  return `Тестовое описание ${randomUUID().slice(0, 8)}`;
}