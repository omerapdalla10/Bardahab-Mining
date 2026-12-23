export interface OutgoingEmail {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}

export interface EmailProvider {
  send(email: OutgoingEmail): Promise<void>;
}

/**
 * Dev default — logs instead of sending. EXT-02: in production this is
 * replaced by an authenticated HTTPS-API provider (e.g. Resend), never raw
 * SMTP — App Platform blocks SMTP ports (design doc §7).
 */
class ConsoleEmailProvider implements EmailProvider {
  async send(email: OutgoingEmail): Promise<void> {
    console.log(`[email:dev] to=${email.to} subject="${email.subject}"\n${email.text}`);
  }
}

class ResendEmailProvider implements EmailProvider {
  constructor(
    private readonly apiKey: string,
    private readonly from: string,
  ) {}

  async send(email: OutgoingEmail): Promise<void> {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: this.from,
        to: email.to,
        subject: email.subject,
        text: email.text,
        reply_to: email.replyTo,
      }),
    });
    if (!response.ok) {
      throw new Error(`Resend responded ${response.status}`);
    }
  }
}

let provider: EmailProvider | null = null;

export function getEmailProvider(): EmailProvider {
  if (provider) return provider;
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "no-reply@bardahab.com";
  provider = apiKey ? new ResendEmailProvider(apiKey, from) : new ConsoleEmailProvider();
  return provider;
}
