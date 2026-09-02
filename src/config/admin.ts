/**
 * Centralized Admin Authorization Configuration.
 *
 * Reads comma-separated authorized admin emails from environment variable NEXT_PUBLIC_ADMIN_EMAILS.
 * Defaults to development allowlist if env variable is unset.
 */
const rawAdminEmails =
  process.env.NEXT_PUBLIC_ADMIN_EMAILS ||
  "admin@example.com,admin@eros.com,sukant@example.com";

export const ADMIN_EMAILS: string[] = rawAdminEmails
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter((e) => e.length > 0);

/**
 * Checks whether a given email address is in the authorized admin allowlist.
 */
export function isEmailAdmin(email: string | null | undefined): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.trim().toLowerCase());
}
