import type { Locator, Page } from "@playwright/test";

/** The header shown on every page. */
export class NavBar {
  readonly loginButton: Locator;
  readonly signupButton: Locator;
  readonly logoutButton: Locator;
  readonly profileButton: Locator;

  constructor(page: Page) {
    const nav = page.locator("nav.nav-header");
    this.loginButton = nav.getByRole("button", { name: "Log in" });
    this.signupButton = nav.getByRole("button", { name: "Sign up" });
    this.logoutButton = nav.getByRole("button", { name: "Log out" });
    this.profileButton = nav.getByRole("button", { name: "Profile" });
  }
}
