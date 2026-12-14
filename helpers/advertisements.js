import { apiURL } from '../configs/environment.js';
import { readTestImage } from './files.js';

function auth(token) {
  return { Authorization: `Bearer ${token}` };
}

// POST /advertisement — multipart/form-data
export async function createAdvertisementViaApi(request, token, payload) {
  const buffer = readTestImage();
  const res = await request.post(`${apiURL}/advertisement`, {
    headers: auth(token),
    multipart: {
      title: payload.title,
      description: payload.description,
      ...(payload.price !== undefined && { price: String(payload.price) }),
      ...(payload.quantity !== undefined && { quantity: String(payload.quantity) }),
      photos: { name: 'test_photo.png', mimeType: 'image/png', buffer },
    },
  });
  if (!res.ok()) {
    throw new Error(`Создание объявления: ${res.status()} ${await res.text()}`);
  }
  return res.json();
}

// GET /advertisement?id=...
export async function getAdvertisementViaApi(request, token, id) {
  const res = await request.get(`${apiURL}/advertisement`, {
    headers: auth(token),
    params: { id },
  });
  if (!res.ok()) throw new Error(`Получение объявления ${id}: ${res.status()}`);
  return res.json();
}

// DELETE /advertisement?id=...
export async function deleteAdvertisementViaApi(request, token, id) {
  const res = await request.delete(`${apiURL}/advertisement`, {
    headers: auth(token),
    params: { id },
  });
  if (!res.ok() && res.status() !== 404) {
    throw new Error(`Удаление объявления ${id}: ${res.status()}`);
  }
}

// GET /my/advertisements?search=... — список объявлений текущего пользователя
export async function listMyAdvertisements(request, token, search) {
  const res = await request.get(`${apiURL}/my/advertisements`, {
    headers: auth(token),
    params: { limit: 50, ...(search && { search }) },
  });
  if (!res.ok()) throw new Error(`Список моих объявлений: ${res.status()}`);
  return res.json();
}

// Найти ID объявления текущего пользователя по точному названию
export async function findMyAdIdByTitle(request, token, title) {
  const data = await listMyAdvertisements(request, token, title);
  const items = data.items ?? data.advertisements ?? data;
  const match = items.find((a) => a.title === title);
  return match?.id ?? null;
}