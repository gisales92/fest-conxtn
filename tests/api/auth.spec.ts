import { test, expect } from "./fixtures";
import { ApiClient } from "../support/api-client";
import { demoUser, newUser } from "../support/test-data";

test.describe("POST /api/auth/session (log in)", () => {
  test("logs in with a username", async ({ visitor }) => {
    const response = await visitor.login(demoUser.username, demoUser.password);

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body).toMatchObject({ username: demoUser.username, email: demoUser.email });
    expect(body.id).toEqual(expect.any(Number));
  });

  test("logs in with an email address", async ({ visitor }) => {
    const response = await visitor.login(demoUser.email, demoUser.password);

    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ username: demoUser.username });
  });

  test("keeps the JWT in an httpOnly cookie and out of the response body", async ({ visitor }) => {
    const response = await visitor.login(demoUser.username, demoUser.password);
    const body = await response.json();

    expect(body).not.toHaveProperty("token");
    expect(body).not.toHaveProperty("hashedPassword");

    const tokenCookie = (await visitor.cookies()).find((cookie) => cookie.name === "token");
    expect(tokenCookie, "a token cookie should be set").toBeDefined();
    expect(tokenCookie!.httpOnly).toBe(true);
  });

  test("rejects a wrong password", async ({ visitor }) => {
    const response = await visitor.login(demoUser.username, "not-the-password");

    expect(response.status()).toBe(401);
    expect(await response.json()).toMatchObject({ message: "Invalid credentials", statusCode: 401 });
  });

  test("answers 400 with one message per missing field", async ({ visitor }) => {
    // Regression: the validation middleware used to call next() twice here,
    // which let the request carry on into the route after the error was sent.
    const response = await visitor.post("/api/auth/session", {});

    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.statusCode).toBe(400);
    expect(body.message).toMatchObject({
      credential: "A valid email or username is required",
      password: "Password is required",
    });
  });

  test("refuses a request that has no CSRF token", async ({ visitor }) => {
    const response = await visitor.postWithoutCsrf("/api/auth/session", {
      credential: demoUser.username,
      password: demoUser.password,
    });

    expect(response.status()).toBe(403);
  });
});

test.describe("GET /api/auth/session (current user)", () => {
  test("answers 401 when nobody is logged in", async ({ visitor }) => {
    const response = await visitor.get("/api/auth/session");

    expect(response.status()).toBe(401);
    expect(await response.json()).toMatchObject({ message: "Authentication required" });
  });

  test("returns the logged-in user", async ({ member }) => {
    const response = await member.client.get("/api/auth/session");

    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({
      id: member.user.id,
      username: member.credentials.username,
      email: member.credentials.email,
    });
  });
});

test.describe("POST /api/auth/signup", () => {
  test("creates the user and logs them in", async ({ baseURL }) => {
    const details = newUser();
    const { client, user } = await ApiClient.signedUp(baseURL, details);

    expect(user).toMatchObject({
      username: details.username,
      email: details.email,
      firstName: details.firstName,
      lastName: details.lastName,
    });
    expect(user).not.toHaveProperty("token");

    const session = await client.get("/api/auth/session");
    expect(session.status()).toBe(200);
    await client.dispose();
  });

  test("refuses an email or username that is already taken", async ({ visitor, member }) => {
    const response = await visitor.post("/api/auth/signup", {
      ...newUser(),
      email: member.credentials.email,
      username: member.credentials.username,
    });

    expect(response.status()).toBe(403);
    expect(await response.json()).toMatchObject({
      message: "User already exists",
      errors: {
        email: "User with that email already exists",
        username: "User with that username already exists",
      },
    });
  });

  test("validates the password length", async ({ visitor }) => {
    const response = await visitor.post("/api/auth/signup", { ...newUser(), password: "12345" });

    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.message).toMatchObject({ password: "Password must be 6 characters or more." });
  });
});

test.describe("POST /api/auth/logout", () => {
  test("ends the session", async ({ member }) => {
    const logout = await member.client.logout();
    expect(logout.status()).toBe(200);
    expect(await logout.json()).toMatchObject({ message: "User logged out" });

    const session = await member.client.get("/api/auth/session");
    expect(session.status()).toBe(401);
  });

  test("cannot be triggered with a GET request", async ({ member }) => {
    // Regression: GET /api/auth/logout used to log the user out, so any link or
    // image tag pointing at it could end someone's session.
    const response = await member.client.get("/api/auth/logout");
    expect(response.status()).toBe(404);

    const session = await member.client.get("/api/auth/session");
    expect(session.status()).toBe(200);
  });
});
