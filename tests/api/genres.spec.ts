import { test, expect } from "./fixtures";

test.describe("genre subscriptions (/api/my/genres)", () => {
  test("a user can subscribe to a genre and unsubscribe again", async ({ member, visitor }) => {
    const { client, user } = member;
    const { genres } = await (await visitor.get("/api/genres")).json();
    const genre = genres[0];

    const subscribe = await client.post("/api/my/genres", { userId: user.id, genreId: genre.id });
    expect(subscribe.status()).toBe(201);
    expect(await subscribe.json()).toMatchObject({ userId: user.id, genre: { id: genre.id, type: genre.type } });

    const again = await client.post("/api/my/genres", { userId: user.id, genreId: genre.id });
    expect(again.status()).toBe(200);
    expect(await again.json()).toMatchObject({ message: "Already subscribed" });

    expect((await (await client.get("/api/my/genres")).json()).genres).toEqual([genre]);
    expect((await (await visitor.get(`/api/users/${user.id}/genres`)).json()).genres).toEqual([genre]);

    const unsubscribe = await client.delete(`/api/my/genres/${genre.id}`);
    expect(unsubscribe.status()).toBe(200);
    expect(await unsubscribe.json()).toMatchObject({ message: "Successfully Unsubscribed" });
    expect((await (await client.get("/api/my/genres")).json()).genres).toEqual([]);
  });

  test("answers 404 for a genre that does not exist", async ({ member }) => {
    // Regression: this branch sent the 404 without returning, then carried on
    // and tried to create the subscription anyway.
    const response = await member.client.post("/api/my/genres", { userId: member.user.id, genreId: 999999 });

    expect(response.status()).toBe(404);
    expect(await response.json()).toMatchObject({ message: "Unable to find a Genre with that ID" });
    expect((await (await member.client.get("/api/my/genres")).json()).genres).toEqual([]);
  });

  test("a user cannot subscribe someone else", async ({ member, otherMember }) => {
    const response = await member.client.post("/api/my/genres", { userId: otherMember.user.id, genreId: 1 });

    expect(response.status()).toBe(403);
  });
});
