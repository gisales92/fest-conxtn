import { test, expect } from "./fixtures";
import { demoUser, newUser } from "../support/test-data";

test.describe("logging in and out", () => {
  test("a user can log in through the modal", async ({ homePage, nav, loginModal }) => {
    await homePage.goto();
    await nav.loginButton.click();
    await expect(loginModal.heading).toBeVisible();

    await loginModal.logIn(demoUser.username, demoUser.password);

    await expect(loginModal.root).toBeHidden();
    await expect(nav.logoutButton).toBeVisible();
    await expect(nav.profileButton).toBeVisible();
    await expect(nav.loginButton).toBeHidden();
  });

  test("the demo-user link fills in working credentials", async ({ homePage, nav, loginModal }) => {
    await homePage.goto();
    await nav.loginButton.click();

    await loginModal.demoUserLink.click();
    await expect(loginModal.credentialInput).toHaveValue(demoUser.username);
    await loginModal.submitButton.click();

    await expect(nav.logoutButton).toBeVisible();
  });

  test("a wrong password shows an error and keeps the modal open", async ({ homePage, nav, loginModal }) => {
    // Regression: a rejected login used to surface as an unhandled error, so
    // this message never appeared.
    await homePage.goto();
    await nav.loginButton.click();

    await loginModal.logIn(demoUser.username, "not-the-password");

    await expect(loginModal.root.getByText("Invalid credentials")).toBeVisible();
    await expect(nav.logoutButton).toBeHidden();
  });

  test("empty fields are caught before anything is sent", async ({ homePage, nav, loginModal }) => {
    await homePage.goto();
    await nav.loginButton.click();

    await loginModal.submitButton.click();

    await expect(loginModal.root.getByText("A valid username or email is required")).toBeVisible();
    await expect(loginModal.root.getByText("Password is required")).toBeVisible();
  });

  test("a new visitor can sign up and is logged in straight away", async ({ homePage, nav, signupModal }) => {
    await homePage.goto();
    await nav.signupButton.click();
    await expect(signupModal.heading).toBeVisible();

    await signupModal.signUp(newUser());

    await expect(signupModal.root).toBeHidden();
    await expect(nav.logoutButton).toBeVisible();
  });

  test("a logged-in user can log out", async ({ member, homePage, nav }) => {
    await homePage.goto();
    await expect(nav.logoutButton).toBeVisible();

    await nav.logoutButton.click();

    await expect(nav.loginButton).toBeVisible();
    await expect(nav.logoutButton).toBeHidden();
  });

  test("the profile page sends logged-out visitors to the login page", async ({ page }) => {
    await page.goto("/profile");

    await expect(page).toHaveURL(/\/login$/);
  });
});
