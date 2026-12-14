import { BasePage } from './basePage.js';

export class CreateAdPage extends BasePage {
  constructor(page) {
    super(page);
    this.titleInput = page.locator('[data-marker="title-input"]');
    this.descriptionInput = page.locator('[data-marker="description-input"]');
    this.priceInput = page.locator('[data-marker="price-input"]');
    this.quantityToggle = page.locator('[data-marker="quantity-toggle"]');
    this.quantityInput = page.locator('[data-marker="quantity-input"]');
    this.photoInput = page.locator('[data-marker="photo-input"]');
    this.submitButton = page.locator('[data-marker="submit-button"]');
    this.titleError = page.locator('[data-marker="title-error"]');
    this.descriptionError = page.locator('[data-marker="description-error"]');
    this.photoError = page.locator('[data-marker="photo-error"]');
    this.priceError = page.locator('[data-marker="price-error"]');
    this.quantityError = page.locator('[data-marker="quantity-error"]');
  }

  async open() { await this.page.goto('/advertisements/create'); }

  async fillTitle(v) { await this.titleInput.fill(v); }
  async fillDescription(v) { await this.descriptionInput.fill(v); }
  async fillPrice(v) { await this.priceInput.fill(String(v)); }
  async fillQuantity(v) { await this.quantityInput.fill(String(v)); }
  async enableMultipleItems() {await this.quantityToggle.click();}
  async attachPhoto(path) { await this.photoInput.setInputFiles(path); }
  async submit() { await this.submitButton.click(); }

  async publish({ title, description, price, quantity, photoPath, multipleItems }) {
    if (title !== undefined) await this.fillTitle(title);
    if (description !== undefined) await this.fillDescription(description);
    if (price !== undefined) await this.fillPrice(price);
    if (multipleItems) await this.enableMultipleItems();
    if (quantity !== undefined) await this.fillQuantity(quantity);
    if (photoPath) await this.attachPhoto(photoPath);
    await this.submit();
  }
}