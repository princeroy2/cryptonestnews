import { NextResponse } from "next/server";

/**
 * Newsletter signup endpoint.
 *
 * The original site called a Base44 server function that is not part of the
 * exported bundle, so this is a working stand-in: it validates the address and
 * accepts it. To actually store subscribers, send `email` to your provider
 * (Resend, Mailchimp, ConvertKit, Buttondown, a database, ...) where marked.
 */
export async function POST(request: Request) {
  let body: { email?: unknown; source?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return NextResponse.json({ ok: false, error: "Enter a valid email address." }, { status: 400 });
  }

  // TODO: persist `email` with your email provider or database here.

  return NextResponse.json({ ok: true });
}
