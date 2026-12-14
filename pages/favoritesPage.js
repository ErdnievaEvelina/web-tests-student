import { BasePage } from './basePage.js';

export class FavoritesPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.locator('[data-marker="favorites-title"]');
    this.emptyMessage = page.getByRole('heading', { name: 'В избранном пока пусто' });
    this.cards = page.locator('[data-marker="advertisement-card"]');
    this.searchInput = page.locator('[data-marker="favorites-search"]');
  }

  async open() { await this.page.goto('/favorites'); }

  async search(text) {
    await this.searchInput.fill(text);
  }

  cardByTitle(title) {
    return this.cards.filter({ hasText: title });
  }

  favoriteButtonByTitle(title) {
    return this.cardByTitle(title).locator('[data-marker="favorite-button"]');
  }

  async clickFavoriteButtonByTitle(title) {
    await this.favoriteButtonByTitle(title).click();
  }
}