import type { Locator, Page } from "@playwright/test";

export class LoginModal {
  readonly root: Locator;
  readonly heading: Locator;
  readonly credentialInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly demoUserLink: Locator;

  constructor(page: Page) {
    this.root = page.locator(".login-modal");
    this.heading = this.root.getByRole("heading", { name: "Log in" });
    // The form's labels aren't wired to their inputs (no matching ids), so
    // getByLabel can't find these. Target the inputs by name instead.
    this.credentialInput = this.root.locator('input[name="credential"]');
    this.passwordInput = this.root.locator('input[name="password"]');
    this.submitButton = this.root.getByRole("button", { name: "Submit" });
    this.demoUserLink = this.root.getByText("Log in as a demo user.");
  }

  async logIn(credential: string, password: string) {
    await this.credentialInput.fill(credential);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }
}
