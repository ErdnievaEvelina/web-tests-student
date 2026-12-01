import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.email = page.locator('div.mb-3').nth(1).locator('span.text-gray-900');
  }
}