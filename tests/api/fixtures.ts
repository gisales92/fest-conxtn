import { test as base, expect } from "@playwright/test";
import { ApiClient, type SessionUser } from "../support/api-client";
import { newUser, type NewUser } from "../support/test-data";

interface Member {
  client: ApiClient;
  /** The user as the API returned it at sign-up. */
  user: SessionUser;
  /** The details used to sign up, including the password. */
  credentials: NewUser;
}

interface ApiFixtures {
  /** A visitor who is not logged in. */
  visitor: ApiClient;
  /** A freshly signed-up, logged-in user that belongs to this test only. */
  member: Member;
  /** A second fresh user, for "someone else's data" checks. */
  otherMember: Member;
  /** The id of a seeded event to attach posts and RSVPs to. */
  eventId: number;
}

async function signUp(baseURL: string | undefined): Promise<Member> {
  const credentials = newUser();
  const { client, user } = await ApiClient.signedUp(baseURL, credentials);
  return { client, user, credentials };
}

export const test = base.extend<ApiFixtures>({
  visitor: async ({ baseURL }, use) => {
    const client = await ApiClient.create(baseURL);
    await use(client);
    await client.dispose();
  },

  member: async ({ baseURL }, use) => {
    const member = await signUp(baseURL);
    await use(member);
    await member.client.dispose();
  },

  otherMember: async ({ baseURL }, use) => {
    const member = await signUp(baseURL);
    await use(member);
    await member.client.dispose();
  },

  eventId: async ({ visitor }, use) => {
    const response = await visitor.get("/api/events");
    expect(response.status()).toBe(200);
    const { events } = await response.json();
    await use(events[0].id);
  },
});

export { expect };
