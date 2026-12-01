import { test, expect } from '../../fixtures/auth.fixture.js';
import { MainPage } from '../../pages/mainPage.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { ProfilePage } from '../../pages/profilePage.js';
import { loadCredentials } from '../../configs/environment.js';

test.describe('Практика:', () => {
  test('Пустая форма', async ({ page }) => {
    const mainPage = new MainPage(page);
    const loginPopup = new LoginPopupPage(page);

    await mainPage.open();
    await mainPage.openLogin();
    await loginPopup.submit();

    await expect(loginPopup.emailError).toHaveText('Email обязателен');
    await expect(loginPopup.passwordError).toHaveText('Пароль обязателен');
  });

  test('Вход через API', async ({ authedPage }) => {
    // Arrange
    const mainPage = new MainPage(authedPage);
    const profilePage = new ProfilePage(authedPage);
    const { email } = loadCredentials();

    // Act
    await mainPage.open();
    await mainPage.openProfile();

    // Assert
    await expect(profilePage.email).toHaveText(email);
  });

});