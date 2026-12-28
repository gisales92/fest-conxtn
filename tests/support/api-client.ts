import { request, type APIRequestContext, type APIResponse } from "@playwright/test";
import type { NewUser } from "./test-data";

export interface SessionUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
}

/**
 * One browser-less "visitor" to the API with its own cookie jar.
 *
 * The API protects every non-GET request with a CSRF token (csurf). A client
 * has to fetch a token from /api/csrf/restore and send it back in the
 * XSRF-Token header, exactly as the React app does. This class does that so
 * the tests can read like plain HTTP calls.
 */
export class ApiClient {
  private csrf: string | undefined;

  private constructor(private readonly context: APIRequestContext) {}

  static async create(baseURL: string | undefined): Promise<ApiClient> {
    if (!baseURL) throw new Error("The api project needs a baseURL (see playwright.config.ts)");
    return new ApiClient(await request.newContext({ baseURL }));
  }

  /** Sign up a new user. The client is logged in as that user afterwards. */
  static async signedUp(baseURL: string | undefined, user: NewUser) {
    const client = await ApiClient.create(baseURL);
    const response = await client.post("/api/auth/signup", user);
    if (!response.ok()) {
      throw new Error(`Sign-up failed with ${response.status()}: ${await response.text()}`);
    }
    return { client, user: (await response.json()) as SessionUser };
  }

  /** Log in as an existing user. */
  static async loggedIn(baseURL: string | undefined, credential: string, password: string) {
    const client = await ApiClient.create(baseURL);
    const response = await client.login(credential, password);
    if (!response.ok()) {
      throw new Error(`Login failed with ${response.status()}: ${await response.text()}`);
    }
    return { client, user: (await response.json()) as SessionUser };
  }

  private async csrfToken(): Promise<string> {
    if (this.csrf) return this.csrf;
    await this.context.get("/api/csrf/restore");
    const { cookies } = await this.context.storageState();
    const cookie = cookies.find((c) => c.name === "XSRF-TOKEN");
    if (!cookie) throw new Error("GET /api/csrf/restore did not set an XSRF-TOKEN cookie");
    this.csrf = decodeURIComponent(cookie.value);
    return this.csrf;
  }

  get(path: string): Promise<APIResponse> {
    return this.context.get(path);
  }

  async post(path: string, data?: object): Promise<APIResponse> {
    return this.context.post(path, { data, headers: { "XSRF-Token": await this.csrfToken() } });
  }

  async put(path: string, data?: object): Promise<APIResponse> {
    return this.context.put(path, { data, headers: { "XSRF-Token": await this.csrfToken() } });
  }

  async delete(path: string): Promise<APIResponse> {
    return this.context.delete(path, { headers: { "XSRF-Token": await this.csrfToken() } });
  }

  /** A POST with no CSRF token, to check that the API refuses it. */
  postWithoutCsrf(path: string, data?: object): Promise<APIResponse> {
    return this.context.post(path, { data });
  }

  login(credential: string, password: string): Promise<APIResponse> {
    return this.post("/api/auth/session", { credential, password });
  }

  logout(): Promise<APIResponse> {
    return this.post("/api/auth/logout");
  }

  /** The cookies this client currently holds. */
  async cookies() {
    return (await this.context.storageState()).cookies;
  }

  dispose(): Promise<void> {
    return this.context.dispose();
  }
}
