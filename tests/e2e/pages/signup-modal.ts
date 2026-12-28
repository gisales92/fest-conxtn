import type { Locator, Page } from "@playwright/test";
import type { NewUser } from "../../support/test-data";

export class SignupModal {
  readonly root: Locator;
  readonly heading: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    this.root = page.locator(".signup-modal");
    this.heading = this.root.getByRole("heading", { name: "Sign up" });
    this.submitButton = this.root.getByRole("button", { name: "Submit" });
  }

  private field(name: string): Locator {
    return this.root.locator(`input[name="${name}"]`);
  }

  async signUp(user: NewUser) {
    await this.field("firstName").fill(user.firstName);
    await this.field("lastName").fill(user.lastName);
    await this.field("email").fill(user.email);
    await this.field("username").fill(user.username);
    await this.field("password").fill(user.password);
    await this.field("confirmPassword").fill(user.password);
    await this.submitButton.click();
  }
}
