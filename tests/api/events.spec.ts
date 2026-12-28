import { test, expect } from "./fixtures";
import { seededEvent, seededGenres } from "../support/test-data";

const eventFields = [
  "id",
  "name",
  "url",
  "startDate",
  "endDate",
  "venueName",
  "address",
  "city",
  "state",
  "zipCode",
  "lat",
  "lng",
  "mainPicUrl",
  "description",
  "link",
  "genre",
];

function expectSortedByStartDate(events: { startDate: string }[]) {
  const dates = events.map((event) => event.startDate);
  expect(dates).toEqual([...dates].sort());
}

test.describe("GET /api/events", () => {
  test("lists every seeded festival, soonest first", async ({ visitor }) => {
    const response = await visitor.get("/api/events");

    expect(response.status()).toBe(200);
    const { events } = await response.json();
    expect(events.length).toBeGreaterThan(0);
    expect(events.map((event: { name: string }) => event.name)).toContain(seededEvent.name);
    for (const field of eventFields) {
      expect(events[0], `an event should have "${field}"`).toHaveProperty(field);
    }
    expectSortedByStartDate(events);
  });

  test("only lists festivals that have not finished", async ({ visitor }) => {
    // The seeder rolls the demo dates forward so the list never goes stale.
    const { events } = await (await visitor.get("/api/events")).json();
    const today = new Date().toISOString().slice(0, 10);

    for (const event of events) {
      expect(event.endDate >= today, `${event.name} ends ${event.endDate}`).toBe(true);
    }
  });

  test("filters by genre and keeps the date order", async ({ visitor }) => {
    const { genres } = await (await visitor.get("/api/genres")).json();
    const house = genres.find((genre: { type: string }) => genre.type === "House");

    const response = await visitor.get(`/api/events?genreId=${house.id}`);

    expect(response.status()).toBe(200);
    const { events } = await response.json();
    expect(events.length).toBeGreaterThan(0);
    for (const event of events) {
      expect(event.genre).toBe("House");
    }
    // Regression: the filtered list used to come back unsorted.
    expectSortedByStartDate(events);
  });

  test("answers 404 for a genre that does not exist", async ({ visitor }) => {
    const response = await visitor.get("/api/events?genreId=999999");

    expect(response.status()).toBe(404);
    expect(await response.json()).toMatchObject({
      message: "Unable to find a Genre with that ID",
      statusCode: 404,
    });
  });
});

test.describe("GET /api/events/:eventId", () => {
  test("returns one festival", async ({ visitor, eventId }) => {
    const response = await visitor.get(`/api/events/${eventId}`);

    expect(response.status()).toBe(200);
    const event = await response.json();
    expect(event.id).toBe(eventId);
    for (const field of eventFields) {
      expect(event, `the event should have "${field}"`).toHaveProperty(field);
    }
  });

  for (const missingId of ["999999", "not-a-number"]) {
    test(`answers 404 for the id "${missingId}"`, async ({ visitor }) => {
      const response = await visitor.get(`/api/events/${missingId}`);

      expect(response.status()).toBe(404);
      expect(await response.json()).toMatchObject({
        message: "Unable to find an Event with that ID",
        statusCode: 404,
      });
    });
  }
});

test.describe("reference data", () => {
  test("GET /api/genres lists the seeded genres", async ({ visitor }) => {
    const response = await visitor.get("/api/genres");

    expect(response.status()).toBe(200);
    const { genres } = await response.json();
    expect(genres.map((genre: { type: string }) => genre.type).sort()).toEqual([...seededGenres].sort());
  });

  test("GET /api/rsvps lists the two RSVP choices", async ({ visitor }) => {
    const response = await visitor.get("/api/rsvps");

    expect(response.status()).toBe(200);
    const { rsvps } = await response.json();
    expect(rsvps.map((rsvp: { type: string }) => rsvp.type).sort()).toEqual(["going", "interested"]);
  });
});
