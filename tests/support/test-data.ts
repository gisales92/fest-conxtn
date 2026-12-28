/** Users and events that db/seeders puts in every fresh database. */
export const demoUser = {
  username: "Demo-lition",
  email: "demo@example.com",
  password: "password",
} as const;

export const secondSeedUser = {
  username: "Strawhat_Luffy",
  email: "luffy@example.com",
  password: "password",
} as const;

/** The first seeded festival: its page lives at /events/secret-dreams. */
export const seededEvent = {
  name: "Secret Dreams Music & Arts Festival",
  url: "secret-dreams",
} as const;

export const seededGenres = [
  "House",
  "Techno",
  "EDM",
  "Indie",
  "Bass",
  "Hip Hop & Rap",
  "Trance",
] as const;

/** RSVP ids from db/seeders: 1 is "going", 2 is "interested". */
export const RSVP = { going: 1, interested: 2 } as const;

export interface NewUser {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
}

/** A short lowercase id that won't collide between tests or between runs. */
export function uniqueId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * A brand-new user. Tests that change data sign up their own user so they
 * never depend on, or disturb, the seeded users.
 * Usernames must be 4-25 characters and emails must be lowercase.
 */
export function newUser(): NewUser {
  const id = uniqueId();
  return {
    firstName: "Test",
    lastName: "User",
    username: `qa_${id}`,
    email: `qa_${id}@example.com`,
    password: "password123",
  };
}
