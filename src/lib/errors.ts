/**
 * Turns low-level errors (network failures, Supabase messages) into text a customer can act on.
 */
export const friendlyError = (message?: string | null): string => {
  const m = (message || "").toLowerCase();
  if (!m) return "Something went wrong. Please try again.";
  if (m.includes("failed to fetch") || m.includes("networkerror") || m.includes("network request failed") || m.includes("load failed")) {
    return "We couldn't reach our server. Please check your internet connection and try again.";
  }
  if (m.includes("invalid login credentials")) return "That email and password don't match. Please try again.";
  if (m.includes("email not confirmed")) return "Please confirm your email address first. Check your inbox for the link we sent.";
  if (m.includes("user already registered")) return "An account with this email already exists. Try signing in instead.";
  if (m.includes("password should be at least")) return "Your password must be at least 6 characters.";
  if (m.includes("rate limit") || m.includes("too many requests")) return "Too many attempts. Please wait a minute and try again.";
  return message as string;
};

/** Only allow redirects to pages on this site (blocks "//evil.com" and full URLs). */
export const safeRedirect = (target: string | null): string | null => {
  if (!target || !target.startsWith("/") || target.startsWith("//")) return null;
  return target;
};
