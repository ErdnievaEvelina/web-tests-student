import { BasePage } from './basePage.js';

export class LoginPopupPage extends BasePage {
  constructor(page) {
    super(page);
    this.submitButton = page.locator('[data-marker="login-submit-button"]');
    this.emailError = page.locator('[data-marker="email-error"]');
    this.passwordError = page.locator('[data-marker="password-error"]');
    this.registrationLink = page.locator('[data-marker="register-link"]');
    this.heading = page.locator('[data-marker="login-header"]');
  }

  async submit() {
    await this.submitButton.click();
  }

  async openRegistration() {
    await this.registrationLink.click();
  }
}