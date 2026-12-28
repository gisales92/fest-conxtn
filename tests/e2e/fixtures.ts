import { test as base, expect, type Page } from "@playwright/test";
import { newUser, type NewUser } from "../support/test-data";
import { NavBar } from "./pages/nav-bar";
import { LoginModal } from "./pages/login-modal";
import { SignupModal } from "./pages/signup-modal";
import { HomePage } from "./pages/home-page";
import { EventPage } from "./pages/event-page";
import { NewPostModal } from "./pages/new-post-modal";

interface E2EFixtures {
  nav: NavBar;
  loginModal: LoginModal;
  signupModal: SignupModal;
  homePage: HomePage;
  eventPage: EventPage;
  newPostModal: NewPostModal;
  /** A brand-new user who is already logged in when the test starts. */
  member: NewUser;
}

/**
 * Signs a new user up through the API, using the browser context's own cookie
 * jar, so the page is logged in without clicking through the sign-up form.
 * Sign-up through the UI has its own test in auth.spec.ts.
 */
async function signUpThroughApi(page: Page, user: NewUser) {
  await page.request.get("/api/csrf/restore");
  const cookies = await page.context().cookies();
  const csrfCookie = cookies.find((cookie) => cookie.name === "XSRF-TOKEN");
  if (!csrfCookie) throw new Error("GET /api/csrf/restore did not set an XSRF-TOKEN cookie");

  const response = await page.request.post("/api/auth/signup", {
    data: user,
    headers: { "XSRF-Token": decodeURIComponent(csrfCookie.value) },
  });
  expect(response.ok(), `sign-up answered ${response.status()}`).toBe(true);
}

export const test = base.extend<E2EFixtures>({
  nav: async ({ page }, use) => use(new NavBar(page)),
  loginModal: async ({ page }, use) => use(new LoginModal(page)),
  signupModal: async ({ page }, use) => use(new SignupModal(page)),
  homePage: async ({ page }, use) => use(new HomePage(page)),
  eventPage: async ({ page }, use) => use(new EventPage(page)),
  newPostModal: async ({ page }, use) => use(new NewPostModal(page)),

  member: async ({ page }, use) => {
    const user = newUser();
    await signUpThroughApi(page, user);
    await use(user);
  },
});

export { expect };
