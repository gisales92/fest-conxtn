import { test, expect } from "./fixtures";
import { demoUser } from "../support/test-data";

test.describe("public user profiles (/api/users)", () => {
  test("returns a profile by username without any credentials in it", async ({ visitor }) => {
    const response = await visitor.get(`/api/users/${demoUser.username}`);

    expect(response.status()).toBe(200);
    const profile = await response.json();
    expect(profile).toMatchObject({ username: demoUser.username });
    expect(profile).not.toHaveProperty("hashedPassword");
    expect(profile).not.toHaveProperty("tokenId");
  });

  test("answers 404 for a username that does not exist", async ({ visitor }) => {
    const response = await visitor.get("/api/users/nobody-by-this-name");

    expect(response.status()).toBe(404);
    expect(await response.json()).toMatchObject({ message: "Unable to find a User with that user name" });
  });

  test("a new user's lists start empty", async ({ member, visitor }) => {
    const id = member.user.id;

    expect((await (await visitor.get(`/api/users/${id}/genres`)).json()).genres).toEqual([]);
    expect((await (await visitor.get(`/api/users/${id}/posts`)).json()).posts).toEqual([]);
    expect((await (await visitor.get(`/api/users/${id}/replies`)).json()).replies).toEqual([]);
    expect((await (await visitor.get(`/api/users/${id}/events`)).json()).events).toEqual({
      going: [],
      interested: [],
    });
  });

  for (const list of ["genres", "events", "posts", "replies"]) {
    for (const missingId of ["999999", "not-a-number"]) {
      test(`GET /api/users/${missingId}/${list} answers 404`, async ({ visitor }) => {
        const response = await visitor.get(`/api/users/${missingId}/${list}`);

        expect(response.status()).toBe(404);
        expect(await response.json()).toMatchObject({ message: "Unable to find a User with that ID" });
      });
    }
  }
});
