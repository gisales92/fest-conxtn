import type { Locator, Page } from "@playwright/test";

/** A festival's detail page at "/events/:url", including its message board. */
export class EventPage {
  readonly name: Locator;
  readonly genre: Locator;
  readonly goingButton: Locator;
  readonly interestedButton: Locator;
  readonly clearRsvpButton: Locator;
  readonly newPostButton: Locator;
  readonly board: Locator;

  constructor(private readonly page: Page) {
    this.name = page.locator("h1.event-detail-name");
    this.genre = page.locator(".event-detail-genre");
    const rsvpBar = page.locator(".rsvp-bar-outer");
    this.goingButton = rsvpBar.getByRole("button", { name: "Going" });
    this.interestedButton = rsvpBar.getByRole("button", { name: "Interested" });
    this.clearRsvpButton = rsvpBar.getByRole("button", { name: "Clear" });
    this.newPostButton = page.getByRole("button", { name: "New Post" });
    this.board = page.locator(".event-board-outer");
  }

  async goto(eventUrl: string) {
    await this.page.goto(`/events/${eventUrl}`);
  }

  /** A post on the board, found by its title. */
  post(title: string): Locator {
    return this.board.locator(".post-outer").filter({ hasText: title });
  }

  async deletePost(title: string) {
    await this.post(title).getByText("Delete Post").click();
  }
}
