import { test, expect } from "./fixtures";
import { seededEvent, uniqueId } from "../support/test-data";

test.describe("RSVPs", () => {
  test("a member can RSVP, switch, and clear it", async ({ member, eventPage }) => {
    await eventPage.goto(seededEvent.url);

    await eventPage.goingButton.click();
    await expect(eventPage.goingButton).toHaveClass(/active/);
    await expect(eventPage.clearRsvpButton).toBeVisible();

    await eventPage.interestedButton.click();
    await expect(eventPage.interestedButton).toHaveClass(/active/);
    await expect(eventPage.goingButton).not.toHaveClass(/active/);

    await eventPage.clearRsvpButton.click();
    await expect(eventPage.clearRsvpButton).toBeHidden();
    await expect(eventPage.interestedButton).not.toHaveClass(/active/);
  });

  test("an RSVP is still there after a reload", async ({ member, page, eventPage }) => {
    await eventPage.goto(seededEvent.url);
    await eventPage.goingButton.click();
    await expect(eventPage.goingButton).toHaveClass(/active/);

    await page.reload();

    await expect(eventPage.goingButton).toHaveClass(/active/);
  });

  test("the RSVP bar is only shown to logged-in users", async ({ eventPage }) => {
    await eventPage.goto(seededEvent.url);

    await expect(eventPage.name).toBeVisible();
    await expect(eventPage.goingButton).toBeHidden();
  });
});

test.describe("the festival board", () => {
  test("a member can post to the board and delete the post", async ({ member, eventPage, newPostModal }) => {
    const title = `Carpool from LA ${uniqueId()}`;
    await eventPage.goto(seededEvent.url);

    await eventPage.newPostButton.click();
    await newPostModal.submit(title, "Leaving Friday morning, two seats free.");

    await expect(newPostModal.root).toBeHidden();
    const post = eventPage.post(title);
    await expect(post).toBeVisible();
    await expect(post).toContainText(member.username);

    await eventPage.deletePost(title);
    await expect(post).toBeHidden();
  });

  test("a post needs a title and a body", async ({ member, eventPage, newPostModal }) => {
    await eventPage.goto(seededEvent.url);
    await eventPage.newPostButton.click();

    await newPostModal.submitButton.click();

    await expect(newPostModal.root.getByText("A post title is required")).toBeVisible();
    await expect(newPostModal.root.getByText("A post body is required")).toBeVisible();
  });

  test("a logged-out visitor is asked to log in before posting", async ({ eventPage, loginModal }) => {
    await eventPage.goto(seededEvent.url);

    await eventPage.newPostButton.click();

    await expect(loginModal.heading).toBeVisible();
  });
});
