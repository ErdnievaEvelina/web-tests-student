import { BasePage } from './basePage.js';

export class AdDetailPage extends BasePage {
  constructor(page) {
    super(page);
    this.title = page.locator('[data-marker="ad-title"]');
    this.description = page.locator('[data-marker="ad-description"]');
    this.price = page.locator('[data-marker="ad-price"]');
    this.quantity = page.locator('[data-marker="ad-quantity"]');
    this.photo = page.locator('img[alt*="фото"]').first();
  }
}