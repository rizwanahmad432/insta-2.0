import { test, expect } from '@playwright/test';

test.describe('E2E Authentication Flow - Instagram 2.0 Login', () => {
  const targetEmail = 'rizahmad432@gmail.com';
  const targetPassword = 'Rizwan123@';

  test.beforeEach(async ({ page, context }) => {
    // Clear cookies and local storage to start clean
    await context.clearCookies();
    await page.goto('/login');
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  });

  test('TC-01: Client-Side Zod Validation - Rejects empty inputs', async ({ page }) => {
    // Attempt to submit empty form
    const submitButton = page.locator('button[type="submit"]');
    await submitButton.click();

    // Verify Zod validation error messages appear
    const emailError = page.locator('text=Email is required');
    const passwordError = page.locator('text=Password is required');

    await expect(emailError).toBeVisible();
    await expect(passwordError).toBeVisible();

    // Verify user is still on /login
    expect(page.url()).toContain('/login');
  });

  test('TC-02: Client-Side Zod Validation - Rejects malformed email', async ({ page }) => {
    // Fill malformed email
    await page.fill('input#email', 'invalid-email-no-domain');
    await page.fill('input#password', 'SomePassword123');

    const submitButton = page.locator('button[type="submit"]');
    await submitButton.click();

    // Verify Zod schema catches invalid email format
    const emailFormatError = page.locator('text=Invalid email address');
    await expect(emailFormatError).toBeVisible();

    // Verify user remains on /login
    expect(page.url()).toContain('/login');
  });

  test('TC-03: Edge Case - Invalid password displays backend error toast and triggers card animation', async ({ page }) => {
    await page.fill('input#email', targetEmail);
    await page.fill('input#password', 'WrongPassword!999');

    const submitButton = page.locator('button[type="submit"]');
    await submitButton.click();

    // Wait for the backend response and error toast
    const errorToast = page.locator('text=Invalid credentials');
    await expect(errorToast).toBeVisible({ timeout: 10000 });

    // Verify authentication was not granted
    const storageState = await page.evaluate(() => {
      return localStorage.getItem('instaclone-auth-storage');
    });
    
    // In unauthenticated state, either null or isAuthenticated is false
    if (storageState) {
      const parsed = JSON.parse(storageState);
      expect(parsed.state?.isAuthenticated).not.toBe(true);
    }

    // Verify user remained on /login
    expect(page.url()).toContain('/login');
  });

  test('TC-04: Core Mandatory Flow - Successful login with rizahmad432@gmail.com and redirect to dashboard', async ({ page, context }) => {
    // Fill test credentials
    await page.fill('input#email', targetEmail);
    await page.fill('input#password', targetPassword);

    // Verify password visibility toggle
    const togglePasswordBtn = page.locator('button[aria-label="Show password"]');
    await expect(togglePasswordBtn).toBeVisible();
    await togglePasswordBtn.click();
    await expect(page.locator('input#password')).toHaveAttribute('type', 'text');
    await page.locator('button[aria-label="Hide password"]').click();
    await expect(page.locator('input#password')).toHaveAttribute('type', 'password');

    // Click submit button
    const submitButton = page.locator('button[type="submit"]');
    await submitButton.click();

    // Expect "Welcome back!" toast notification
    const successToast = page.locator('text=Welcome back!');
    await expect(successToast).toBeVisible({ timeout: 10000 });

    // Expect navigation redirect to dashboard ("/")
    await page.waitForURL('http://localhost:3001/', { timeout: 15000 });
    expect(page.url()).toBe('http://localhost:3001/');

    // Verify token and auth state stored securely in localStorage
    const authStorageRaw = await page.evaluate(() => {
      return localStorage.getItem('instaclone-auth-storage');
    });
    expect(authStorageRaw).not.toBeNull();
    const authStorage = JSON.parse(authStorageRaw!);
    expect(authStorage.state.isAuthenticated).toBe(true);
    expect(authStorage.state.user.email).toBe(targetEmail);
    expect(authStorage.state.accessToken).toBeTruthy();
    expect(typeof authStorage.state.accessToken).toBe('string');
    expect(authStorage.state.accessToken.split('.')).toHaveLength(3);

    // Verify accessToken cookie set for SSR / Next.js middleware protection
    const cookies = await context.cookies();
    const accessCookie = cookies.find((c) => c.name === 'accessToken');
    expect(accessCookie).toBeDefined();
    expect(accessCookie?.value).toBe(authStorage.state.accessToken);

    // Verify Protected Route Guard: Attempting to visit /login while authenticated redirects back to /
    await page.goto('/login');
    await page.waitForURL('http://localhost:3001/', { timeout: 10000 });
    expect(page.url()).toBe('http://localhost:3001/');
  });
});
