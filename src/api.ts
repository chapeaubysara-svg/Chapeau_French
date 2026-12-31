/**
 * Backend seam. Everything that must talk to a server goes through this file, so swapping the
 * demo behaviour for the real backend later only touches one place.
 *
 * Demo mode (current): nothing leaves the browser.
 * Production: replace the body with a fetch() to your server function (see docs/BACKEND.md).
 * The Resend API key must live on the server, never in this client code.
 */

export interface EmailRequest {
  to: string[];
  subject: string;
  body: string;
}

export interface EmailResult {
  ok: boolean;
  demo: boolean;
}

export async function sendEmail(_req: EmailRequest): Promise<EmailResult> {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return { ok: true, demo: true };
}
