import { apiURL } from '../configs/environment.js';

function auth(token) {
  return { Authorization: `Bearer ${token}` };
}

// POST /favorites  body: { advertisement_id }
export async function addFavoriteViaApi(request, token, advertisementId) {
  const res = await request.post(`${apiURL}/favorites`, {
    headers: auth(token),
    data: { advertisement_id: advertisementId },
  });
  if (!res.ok() && res.status() !== 409) {
    throw new Error(`Добавление в избранное ${advertisementId}: ${res.status()} ${await res.text()}`);
  }
  return res.status() === 201 ? res.json() : null;
}

// DELETE /favorites/{ad_id}
export async function removeFavoriteViaApi(request, token, advertisementId) {
  const res = await request.delete(`${apiURL}/favorites/${advertisementId}`, {
    headers: auth(token),
  });
  if (!res.ok() && res.status() !== 404) {
    throw new Error(`Удаление из избранного ${advertisementId}: ${res.status()} ${await res.text()}`);
  }
}

// GET /favorites (page/page_size, search)
export async function listFavoritesViaApi(request, token, params = {}) {
  const res = await request.get(`${apiURL}/favorites`, {
    headers: auth(token),
    params: { page: 1, page_size: 50, ...params },
  });
  if (!res.ok()) throw new Error(`Список избранного: ${res.status()}`);
  return res.json();
}

// Найти в избранном по точному названию
export async function findFavoriteIdByTitle(request, token, title) {
  const data = await listFavoritesViaApi(request, token, { search: title });
  const items = data.items ?? data.favorites ?? data;
  const match = items.find((f) => f.advertisement?.title === title || f.title === title);
  return match?.favorite_id ?? match?.advertisement?.id ?? match?.id ?? null;
}