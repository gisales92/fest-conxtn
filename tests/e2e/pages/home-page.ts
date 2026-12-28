import type { Locator, Page } from "@playwright/test";

/** The festival list at "/" and the genre-filtered list at "/genres/:genre". */
export class HomePage {
  readonly eventCards: Locator;
  readonly genreBar: Locator;

  constructor(private readonly page: Page) {
    this.eventCards = page.locator(".event-card");
    this.genreBar = page.locator(".genre-bar-inner");
  }

  async goto() {
    await this.page.goto("/");
  }

  eventCard(name: string): Locator {
    return this.eventCards.filter({ hasText: name });
  }

  genre(name: string): Locator {
    return this.genreBar.locator(".genre-box").filter({ hasText: name });
  }
}
