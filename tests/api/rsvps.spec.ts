import { test, expect } from "./fixtures";
import { RSVP } from "../support/test-data";

test.describe("RSVPs (/api/my/events)", () => {
  test("a user can RSVP, change it, and clear it", async ({ member, eventId }) => {
    const { client, user } = member;

    const going = await client.post("/api/my/events", { userId: user.id, eventId, rsvpId: RSVP.going });
    expect(going.status()).toBe(201);
    expect(await going.json()).toMatchObject({ userId: user.id, rsvp: "going", event: { id: eventId } });

    const repeat = await client.post("/api/my/events", { userId: user.id, eventId, rsvpId: RSVP.going });
    expect(repeat.status()).toBe(200);
    expect(await repeat.json()).toMatchObject({ message: "Already submitted this RSVP" });

    const interested = await client.post("/api/my/events", { userId: user.id, eventId, rsvpId: RSVP.interested });
    expect(interested.status()).toBe(200);
    expect(await interested.json()).toMatchObject({ rsvp: "interested" });

    const mine = await (await client.get("/api/my/events")).json();
    expect(mine.events.going).toEqual([]);
    expect(mine.events.interested.map((event: { id: number }) => event.id)).toEqual([eventId]);

    const clear = await client.delete(`/api/my/events/${eventId}`);
    expect(clear.status()).toBe(200);
    expect(await clear.json()).toMatchObject({ message: "Successfully deleted RSVP" });

    const clearAgain = await client.delete(`/api/my/events/${eventId}`);
    expect(clearAgain.status()).toBe(404);
  });

  test("the RSVP shows on the user's public profile", async ({ member, visitor, eventId }) => {
    await member.client.post("/api/my/events", { userId: member.user.id, eventId, rsvpId: RSVP.going });

    const response = await visitor.get(`/api/users/${member.user.id}/events`);

    expect(response.status()).toBe(200);
    const { events } = await response.json();
    expect(events.going.map((event: { id: number }) => event.id)).toEqual([eventId]);
  });

  test("a user cannot RSVP on someone else's behalf", async ({ member, otherMember, eventId }) => {
    const response = await member.client.post("/api/my/events", {
      userId: otherMember.user.id,
      eventId,
      rsvpId: RSVP.going,
    });

    expect(response.status()).toBe(403);
  });

  test("answers 404 for an unknown event or RSVP type", async ({ member, eventId }) => {
    const { client, user } = member;

    const noEvent = await client.post("/api/my/events", { userId: user.id, eventId: 999999, rsvpId: RSVP.going });
    expect(noEvent.status()).toBe(404);
    expect(await noEvent.json()).toMatchObject({ message: "Unable to find an Event with that ID" });

    const noRsvp = await client.post("/api/my/events", { userId: user.id, eventId, rsvpId: 999999 });
    expect(noRsvp.status()).toBe(404);
    expect(await noRsvp.json()).toMatchObject({ message: "Unable to find an RSVP with that ID" });
  });

  test("requires a logged-in user", async ({ visitor }) => {
    expect((await visitor.get("/api/my/events")).status()).toBe(401);
  });
});
