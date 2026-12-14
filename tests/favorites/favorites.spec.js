import { test, expect } from '../../fixtures/favorites.fixture.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

test.describe('Часть 2. Работа с избранным', () => {
  test('Позитивный: избранное впервые пустое', async ({ page }) => {
    const favorites = new FavoritesPage(page);
    await favorites.open();

    await expect(favorites.heading, 'Ожидался заголовок «Избранное»').toHaveText('Избранное');
    await expect(
      favorites.emptyMessage,
      'Ожидалось сообщение «В избранном пока пусто»',
    ).toHaveText('В избранном пока пусто');
    await expect(favorites.cards, 'Карточек в пустом избранном быть не должно').toHaveCount(0);
  });

  test('Позитивный: добавление из каталога и проверка в избранном', async ({
    page, createdAds,
  }) => {
    const ad = await createdAds.create();
    const catalog = new CatalogPage(page);
    const favorites = new FavoritesPage(page);

    await catalog.open();
    await catalog.search(ad.payload.title);
    await expect(
      catalog.cardByExactTitle(ad.payload.title),
      `Ожидалась карточка "${ad.payload.title}" в каталоге`,
    ).toBeVisible();

    const heart = catalog.favoriteButtonByTitle(ad.payload.title);
    await expect(
      heart,
      'Сердечко до нажатия должно быть не выбрано (aria-pressed="false")',
    ).toHaveAttribute('aria-pressed', 'false');

    await catalog.addToFavoritesFromCatalog(ad.payload.title);
    await expect(
      heart,
      'Сердечко после нажатия должно стать выбранным (aria-pressed="true")',
    ).toHaveAttribute('aria-pressed', 'true');

    await favorites.open();
    await expect(
      favorites.cardByTitle(ad.payload.title),
      `Ожидалась карточка "${ad.payload.title}" в избранном`,
    ).toBeVisible();
  });

  test('Позитивный: избранное сохраняется после перезагрузки', async ({
    page, createdAds,
  }) => {
    const ad = await createdAds.create();
    const catalog = new CatalogPage(page);
    const favorites = new FavoritesPage(page);

    await catalog.open();
    await catalog.search(ad.payload.title);
    await catalog.addToFavoritesFromCatalog(ad.payload.title);
    await expect(catalog.favoriteButtonByTitle(ad.payload.title)).toHaveAttribute('aria-pressed', 'true');

    await favorites.open();
    await expect(favorites.cardByTitle(ad.payload.title)).toBeVisible();

    await page.reload();
    await expect(
      favorites.cardByTitle(ad.payload.title),
      `После перезагрузки карточка "${ad.payload.title}" должна остаться`,
    ).toBeVisible();
    await expect(
      favorites.favoriteButtonByTitle(ad.payload.title),
      'Сердечко в избранном должно остаться выбранным (aria-pressed="true")',
    ).toHaveAttribute('aria-pressed', 'true');
  });

  test('Позитивный: удаление из избранного', async ({ page, createdAds }) => {
    const ad = await createdAds.create();
    const catalog = new CatalogPage(page);
    const favorites = new FavoritesPage(page);

    await catalog.open();
    await catalog.search(ad.payload.title);
    await catalog.addToFavoritesFromCatalog(ad.payload.title);

    await favorites.open();
    await expect(favorites.cardByTitle(ad.payload.title)).toBeVisible();

    await favorites.clickFavoriteButtonByTitle(ad.payload.title);
    await expect(
      favorites.cardByTitle(ad.payload.title),
      `Карточка "${ad.payload.title}" должна исчезнуть`,
    ).toHaveCount(0);
    await expect(favorites.emptyMessage, 'Список должен стать пустым').toBeVisible();

    await catalog.open();
    await catalog.search(ad.payload.title);
    await expect(
      catalog.favoriteButtonByTitle(ad.payload.title),
      'В каталоге сердечко больше не выбрано (aria-pressed="false")',
    ).toHaveAttribute('aria-pressed', 'false');
  });

  test('Негативный: поиск в избранном по несуществующему слову', async ({
    page, createdAds,
  }) => {
    const ad1 = await createdAds.create();
    const ad2 = await createdAds.create();
    const catalog = new CatalogPage(page);
    const favorites = new FavoritesPage(page);

    await catalog.open();
    for (const ad of [ad1, ad2]) {
      await catalog.search(ad.payload.title);
      await catalog.addToFavoritesFromCatalog(ad.payload.title);
      await expect(catalog.favoriteButtonByTitle(ad.payload.title)).toHaveAttribute('aria-pressed', 'true');
    }

    await favorites.open();
    await expect(favorites.cardByTitle(ad1.payload.title)).toBeVisible();
    await expect(favorites.cardByTitle(ad2.payload.title)).toBeVisible();

    await favorites.search('нетакогословавназвании12345');
    await expect(favorites.cards, 'При пустом результате карточек быть не должно').toHaveCount(0);
    await expect(
      favorites.emptyMessage,
      'Ожидалось сообщение «В избранном пока пусто»',
    ).toHaveText('В избранном пока пусто');

    await favorites.search('');
    await expect(favorites.cardByTitle(ad1.payload.title)).toBeVisible();
    await expect(favorites.cardByTitle(ad2.payload.title)).toBeVisible();
    await expect(
      favorites.favoriteButtonByTitle(ad1.payload.title),
      'Сердечко первой карточки выбрано (aria-pressed="true")',
    ).toHaveAttribute('aria-pressed', 'true');
    await expect(
      favorites.favoriteButtonByTitle(ad2.payload.title),
      'Сердечко второй карточки выбрано (aria-pressed="true")',
    ).toHaveAttribute('aria-pressed', 'true');
  });
});