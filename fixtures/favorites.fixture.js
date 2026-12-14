import { test as base } from '@playwright/test';
import { loadCredentials } from '../configs/environment.js';
import { login } from '../helpers/auth.js';
import {
  createAdvertisementViaApi,
  deleteAdvertisementViaApi,
  getAdvertisementViaApi,
} from '../helpers/advertisements.js';
import { addFavoriteViaApi, removeFavoriteViaApi } from '../helpers/favorites.js';
import { uniqueName, uniqueDescription } from '../helpers/files.js';

export const test = base.extend({
  createdAds: async ({ request }, use) => {
    const auth = await login(request, loadCredentials());
    const token = auth.token;
    const created = [];

    const api = {
      token,
      async create(overrides = {}) {
        const payload = {
          title: uniqueName('Избранное'),
          description: uniqueDescription(),
          price: 1000,
          quantity: 1,
          ...overrides,
        };
        const ad = await createAdvertisementViaApi(request, token, payload);
        const item = { id: ad.id, ownerId: ad.user_id, payload, token };
        created.push(item);
        return item;
      },
      async addToFavorites(adId) {
        await addFavoriteViaApi(request, token, adId);
      },
    };

    await use(api);

    for (const { id, ownerId } of created) {
      try {
        await removeFavoriteViaApi(request, token, id);
      } catch { /* ignore */ }
      try {
        const current = await getAdvertisementViaApi(request, token, id).catch(() => null);
        if (current && current.user_id === ownerId) {
          await deleteAdvertisementViaApi(request, token, id);
        }
      } catch {  }
    }
  },
});

export { expect } from '@playwright/test';