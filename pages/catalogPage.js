import { BasePage } from './basePage.js';

export class CatalogPage extends BasePage {
  constructor(page) {
    super(page);
    this.searchInput = page.locator('[data-marker="search-input"]');
    this.cards = page.locator('[data-marker="advertisement-card"]');
  }
  async open() { await this.page.goto('/'); }
  async search(title) {
    await this.searchInput.fill(title);
  }
  cardByExactTitle(title) {
    return this.cards.filter({
      has: this.page.locator('[data-marker="ad-card-title"]', { hasText: title }),
    });
  }
  async openCardByTitle(title) { await this.cardByExactTitle(title).first().click(); }
  favoriteButtonByTitle(title) {
    return this.cardByExactTitle(title).locator('[data-marker="favorite-button"]');
  }

  async addToFavoritesFromCatalog(title) {
    await this.favoriteButtonByTitle(title).click();
  }
}