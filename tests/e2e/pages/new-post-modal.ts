import type { Locator, Page } from "@playwright/test";

export class NewPostModal {
  readonly root: Locator;
  readonly titleInput: Locator;
  readonly bodyInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    this.root = page.locator(".new-post-modal");
    this.titleInput = this.root.locator('input[name="title"]');
    this.bodyInput = this.root.locator('textarea[name="body"]');
    this.submitButton = this.root.getByRole("button", { name: "Submit" });
  }

  async submit(title: string, body: string) {
    await this.titleInput.fill(title);
    await this.bodyInput.fill(body);
    await this.submitButton.click();
  }
}
