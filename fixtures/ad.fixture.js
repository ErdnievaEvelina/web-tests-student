import { test as base } from '@playwright/test';
import { loadCredentials } from '../configs/environment.js';
import { login, applyAuthToLocalStorage } from '../helpers/auth.js';
import {
  createAdvertisementViaApi,
  getAdvertisementViaApi,
  deleteAdvertisementViaApi,
} from '../helpers/advertisements.js';
import { uniqueName, uniqueDescription } from '../helpers/files.js';

export const test = base.extend({
  authedPage: async ({ request, page }, use) => {
    const auth = await login(request, loadCredentials());
    await applyAuthToLocalStorage(page, auth);
    await use(page);
  },

  cleanupAds: async ({ request }, use) => {
    const auth = await login(request, loadCredentials());
    const ids = [];
    await use(ids);
    for (const id of ids) {
      try {
        const current = await getAdvertisementViaApi(request, auth.token, id).catch(() => null);
        if (current && current.user_id === auth.user?.id) {
          await deleteAdvertisementViaApi(request, auth.token, id);
        }
      } catch {
      }
    }
  },

  createdAd: async ({ request }, use) => {
    const auth = await login(request, loadCredentials());
    const token = auth.token;
    const payload = {
      title: uniqueName(),
      description: uniqueDescription(),
      price: 1000,
      quantity: 1,
    };
    const ad = await createAdvertisementViaApi(request, token, payload);
    const id = ad.id;
    const ownerId = ad.user_id; 

    await use({ id, payload, token, ownerId });

    try {
      const current = await getAdvertisementViaApi(request, token, id).catch(() => null);
      if (current && current.user_id === ownerId) {
        await deleteAdvertisementViaApi(request, token, id);
      }
    } catch {
    }
  },
});

export { expect } from '@playwright/test';