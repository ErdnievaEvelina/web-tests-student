import { BasePage } from './basePage.js';

export class MyAdsPage extends BasePage {
  constructor(page) {
    super(page);
    this.adToggle = page.locator('[data-marker="user-menu-button"]');
    this.adsLink = page.locator('[data-marker="my-ads-dropdown-link"]');
    this.adItems = page.locator('[data-marker="my-ad-card"]');
  }
  async open() {
    await this.adToggle.click();
    await this.adsLink.click();
  }
  adByTitle(title) { return this.adItems.filter({ hasText: title }); }
}