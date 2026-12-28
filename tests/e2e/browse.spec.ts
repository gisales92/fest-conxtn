import { test, expect } from "./fixtures";
import { seededEvent } from "../support/test-data";

test.describe("browsing festivals", () => {
  test("the home page lists festivals", async ({ homePage }) => {
    await homePage.goto();

    await expect(homePage.eventCards.first()).toBeVisible();
    await expect(homePage.genreBar).toBeVisible();
  });

  test("a festival card opens that festival's page", async ({ page, homePage, eventPage }) => {
    await homePage.goto();
    const firstCard = homePage.eventCards.first();
    const name = ((await firstCard.locator(".event-card-name").textContent()) ?? "").trim();
    expect(name).not.toBe("");

    await firstCard.click();

    await expect(page).toHaveURL(/\/events\/.+/);
    await expect(eventPage.name).toHaveText(name);
  });

  test("a festival page can be opened directly by its URL", async ({ eventPage }) => {
    await eventPage.goto(seededEvent.url);

    await expect(eventPage.name).toHaveText(seededEvent.name);
    await expect(eventPage.board).toBeVisible();
  });

  test("the genre bar filters the list", async ({ page, homePage, eventPage }) => {
    await homePage.goto();

    await homePage.genre("House").click();

    await expect(page).toHaveURL(/\/genres\/House$/);
    await expect(homePage.genre("House")).toHaveClass(/active/);
    await expect(homePage.eventCards.first()).toBeVisible();

    // every festival in the filtered list should belong to the genre
    await homePage.eventCards.first().click();
    await expect(eventPage.genre).toHaveText("House");
  });
});
