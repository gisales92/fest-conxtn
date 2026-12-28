import { test, expect } from "./fixtures";
import { uniqueId } from "../support/test-data";

const newPost = () => ({
  title: `Ride share ${uniqueId()}`,
  body: "Driving up Friday morning with two spare seats.",
});

test.describe("POST /api/events/:eventId/posts", () => {
  test("requires a logged-in user", async ({ visitor, eventId }) => {
    const response = await visitor.post(`/api/events/${eventId}/posts`, newPost());

    expect(response.status()).toBe(401);
  });

  test("creates a post on the event's board", async ({ member, visitor, eventId }) => {
    const post = newPost();

    const response = await member.client.post(`/api/events/${eventId}/posts`, post);

    expect(response.status()).toBe(201);
    const created = await response.json();
    expect(created).toMatchObject({
      title: post.title,
      body: post.body,
      user: { id: member.user.id, username: member.credentials.username },
      event: { id: eventId },
    });

    const board = await (await visitor.get(`/api/events/${eventId}/posts`)).json();
    expect(board.posts.map((p: { id: number }) => p.id)).toContain(created.id);

    await member.client.delete(`/api/my/posts/${created.id}`);
  });

  test("always records the logged-in user as the author", async ({ member, otherMember, eventId }) => {
    // Regression: the route used to trust a userId sent in the request body,
    // so any logged-in user could publish a post under someone else's name.
    const response = await member.client.post(`/api/events/${eventId}/posts`, {
      ...newPost(),
      userId: otherMember.user.id,
    });

    expect(response.status()).toBe(201);
    const created = await response.json();
    expect(created.user.id).toBe(member.user.id);

    const impersonated = await (await otherMember.client.get("/api/my/posts")).json();
    expect(impersonated.posts).toEqual([]);

    await member.client.delete(`/api/my/posts/${created.id}`);
  });

  test("validates the title and body", async ({ member, eventId }) => {
    const response = await member.client.post(`/api/events/${eventId}/posts`, { title: "", body: "" });

    expect(response.status()).toBe(400);
    const { message } = await response.json();
    expect(message).toMatchObject({
      title: "Please provide a title for your post",
      body: "Please provide a body for your post",
    });
  });

  test("answers 404 for an event that does not exist", async ({ member }) => {
    const response = await member.client.post("/api/events/999999/posts", newPost());

    expect(response.status()).toBe(404);
  });
});

test.describe("editing and deleting posts", () => {
  test("the author can edit and delete their post", async ({ member, eventId }) => {
    const created = await (await member.client.post(`/api/events/${eventId}/posts`, newPost())).json();

    const edit = await member.client.put(`/api/my/posts/${created.id}`, {
      title: "Edited title",
      body: "Edited body",
    });
    expect(edit.status()).toBe(200);
    expect(await edit.json()).toMatchObject({ id: created.id, title: "Edited title", body: "Edited body" });

    const remove = await member.client.delete(`/api/my/posts/${created.id}`);
    expect(remove.status()).toBe(200);
    expect(await remove.json()).toMatchObject({ message: "Successfully deleted post" });

    const mine = await (await member.client.get("/api/my/posts")).json();
    expect(mine.posts).toEqual([]);
  });

  test("nobody else can edit or delete it", async ({ member, otherMember, eventId }) => {
    const created = await (await member.client.post(`/api/events/${eventId}/posts`, newPost())).json();

    const edit = await otherMember.client.put(`/api/my/posts/${created.id}`, {
      title: "Hijacked",
      body: "Hijacked",
    });
    expect(edit.status()).toBe(403);

    const remove = await otherMember.client.delete(`/api/my/posts/${created.id}`);
    expect(remove.status()).toBe(403);

    await member.client.delete(`/api/my/posts/${created.id}`);
  });
});

test.describe("replies", () => {
  test("a reply is recorded under the logged-in user and listed on the post", async ({
    member,
    otherMember,
    visitor,
    eventId,
  }) => {
    const post = await (await member.client.post(`/api/events/${eventId}/posts`, newPost())).json();

    // Regression: like posts, replies used to trust a userId from the request body.
    const response = await otherMember.client.post(`/api/posts/${post.id}/replies`, {
      body: "I'll take a seat!",
      userId: member.user.id,
    });

    expect(response.status()).toBe(200);
    const reply = await response.json();
    expect(reply).toMatchObject({ body: "I'll take a seat!", user: { id: otherMember.user.id } });

    const listed = await (await visitor.get(`/api/posts/${post.id}/replies`)).json();
    expect(listed.replies).toHaveLength(1);
    expect(listed.replies[0]).toMatchObject({ id: reply.id, postId: post.id, user: { id: otherMember.user.id } });

    await member.client.delete(`/api/my/posts/${post.id}`);
  });

  test("only the reply's author can edit or delete it", async ({ member, otherMember, eventId }) => {
    const post = await (await member.client.post(`/api/events/${eventId}/posts`, newPost())).json();
    const reply = await (await otherMember.client.post(`/api/posts/${post.id}/replies`, { body: "First!" })).json();

    expect((await member.client.put(`/api/my/replies/${reply.id}`, { body: "Changed" })).status()).toBe(403);
    expect((await member.client.delete(`/api/my/replies/${reply.id}`)).status()).toBe(403);

    expect((await otherMember.client.put(`/api/my/replies/${reply.id}`, { body: "Changed" })).status()).toBe(200);
    const remove = await otherMember.client.delete(`/api/my/replies/${reply.id}`);
    expect(remove.status()).toBe(200);
    expect(await remove.json()).toMatchObject({ message: "Successfully deleted reply" });

    await member.client.delete(`/api/my/posts/${post.id}`);
  });

  test("requires a body and a real post", async ({ member, eventId }) => {
    const post = await (await member.client.post(`/api/events/${eventId}/posts`, newPost())).json();

    expect((await member.client.post(`/api/posts/${post.id}/replies`, { body: "" })).status()).toBe(400);
    expect((await member.client.post("/api/posts/999999/replies", { body: "Hello" })).status()).toBe(404);

    await member.client.delete(`/api/my/posts/${post.id}`);
  });
});
