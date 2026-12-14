import { test, expect } from '../../fixtures/ad.fixture.js';
import { loadCredentials } from '../../configs/environment.js';
import { login } from '../../helpers/auth.js';
import { findMyAdIdByTitle } from '../../helpers/advertisements.js';
import { CreateAdPage } from '../../pages/createAdPage.js';
import { MyAdsPage } from '../../pages/myAdsPage.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { AdDetailPage } from '../../pages/adDetailPage.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { uniqueName, uniqueDescription, getTestImagePath } from '../../helpers/files.js';

test.describe('Часть 1. Добавление объявления', () => {
  test('Позитивный: публикация и проверка в профиле, поиске и карточке', async ({
    authedPage, request, cleanupAds,
  }) => {
    const createAd = new CreateAdPage(authedPage);
    const myAds = new MyAdsPage(authedPage);
    const catalog = new CatalogPage(authedPage);
    const detail = new AdDetailPage(authedPage);

    const title = uniqueName('Позитив');
    const description = uniqueDescription();
    const price = 1234;
    const quantity = 2;
    const photoPath = getTestImagePath();

    await createAd.open();
    await createAd.publish({ title, description, price, quantity, photoPath, multipleItems: true });

    const auth = await login(request, loadCredentials());
    const createdId = await findMyAdIdByTitle(request, auth.token, title);
    expect(createdId, `Не найден id объявления "${title}" после публикации`).toBeTruthy();
    cleanupAds.push(createdId);

    await myAds.open();
    await expect(
      myAds.adByTitle(title),
      `Ожидалось объявление "${title}" в профиле. Проверьте список «Мои объявления»`,
    ).toBeVisible();

    // Каталог → поиск по полному названию
    await catalog.open();
    await catalog.search(title);
    await expect(
      catalog.cardByExactTitle(title),
      `Ожидалась карточка "${title}" в результатах поиска`,
    ).toBeVisible();

    // Карточка объявления
    await catalog.openCardByTitle(title);
    await expect(detail.title, `Название в карточке. Ожидалось "${title}"`).toHaveText(title);
    await expect(
      detail.description,
      `Описание в карточке. Ожидалось "${description}"`,
    ).toHaveText(description);
    await expect(detail.price,'Цена в карточке. Ожидалось "1 234 ₽"',).toContainText('1 234 ₽');
    await expect(detail.quantity, 'Количество в карточке. Ожидалось 2').toContainText('2');
    await expect(detail.photo).toBeVisible({ timeout: 10_000 });
  });

  test('Негативный: пустая форма — три ошибки', async ({ authedPage }) => {
    const createAd = new CreateAdPage(authedPage);
    await createAd.open();
    await createAd.submit();

    await expect(
      createAd.titleError,
      'Ошибка названия. Ожидалось «Введите название объявления»',
    ).toHaveText('Введите название объявления');
    await expect(
      createAd.descriptionError,
      'Ошибка описания. Ожидалось «Добавьте описание»',
    ).toHaveText('Добавьте описание');
    await expect(
      createAd.photoError,
      'Ошибка фото. Ожидалось «Загрузите хотя бы одну фотографию»',
    ).toHaveText('Загрузите хотя бы одну фотографию');
    await expect(createAd.submitButton, 'Форма должна остаться открытой').toBeVisible();
    await expect(authedPage, 'URL не должен меняться').toHaveURL(/\/advertisements\/create/);
  });

  test('Негативный: цена > 1 000 000 — форма сохраняет значения, запрос не ушёл', async ({
    authedPage,
  }) => {
    const createAd = new CreateAdPage(authedPage);
    const title = uniqueName('Цена');
    const description = uniqueDescription();
    const photoPath = getTestImagePath();

    let createRequestSent = false;
    authedPage.on('request', (r) => {
      if (r.method() === 'POST' && r.url().includes('/api/v1/advertisement')) {
        createRequestSent = true;
      }
    });

    await createAd.open();
    await createAd.publish({ title, description, price: 1_000_001, photoPath });

    await expect(
      createAd.priceError,
      'Ошибка цены. Ожидалось «Цена не должна превышать 1 000 000 ₽»',
    ).toHaveText('Цена не должна превышать 1 000 000 ₽');
    await expect(createAd.titleInput, `Название сохранено. Ожидалось "${title}"`).toHaveValue(title);
    await expect(
      createAd.descriptionInput,
      `Описание сохранено. Ожидалось "${description}"`,
    ).toHaveValue(description);
    await expect(createAd.priceInput, 'Цена сохранена. Ожидалось "1000001"').toHaveValue('1000001');
    expect(createRequestSent, 'POST /advertisement не должен уходить при невалидной цене').toBe(false);
  });

  test('Негативный: количество 101 — форма сохраняет значения, запрос не ушёл', async ({
    authedPage,
  }) => {
    const createAd = new CreateAdPage(authedPage);
    const title = uniqueName('Кол-во');
    const description = uniqueDescription();
    const photoPath = getTestImagePath();

    let createRequestSent = false;
    authedPage.on('request', (r) => {
      if (r.method() === 'POST' && r.url().includes('/api/v1/advertisement')) {
        createRequestSent = true;
      }
    });

    await createAd.open();
    await createAd.publish({
      title, description, price: 500, photoPath, multipleItems: true, quantity: 101,
    });

    await expect(
      createAd.quantityError,
      'Ошибка количества. Ожидалось «Количество не должно превышать 100»',
    ).toHaveText('Количество не должно превышать 100');
    await expect(createAd.titleInput, `Название сохранено. Ожидалось "${title}"`).toHaveValue(title);
    await expect(createAd.priceInput, 'Цена сохранена. Ожидалось "500"').toHaveValue('500');
    await expect(createAd.quantityInput, 'Количество сохранено. Ожидалось "101"').toHaveValue('101');
    expect(createRequestSent, 'POST /advertisement не должен уходить при невалидном количестве').toBe(false);
  });

  test('Гость: редирект на /auth/login с заголовком «Вход в аккаунт»', async ({ page }) => {
    const loginPage = new LoginPopupPage(page);
    await page.goto('/advertisements/create');
    await expect(page, 'Гость должен быть перенаправлен на /auth/login').toHaveURL(/\/auth\/login/);
    await expect(
    loginPage.heading,
  'Заголовок страницы входа. Ожидалось «Вход в аккаунт»',
   ).toContainText('Вход в аккаунт');
  });
});