const ENDPOINT = "https://api.emailjs.com/api/v1.0/email/send";

export class ContactError extends Error {
  constructor(
    message: string,
    readonly kind: "config" | "network" | "rejected",
  ) {
    super(message);
  }
}

export type ContactPayload = { name: string; email: string; message: string };

/**
 * Sends the contact form through EmailJS straight from the browser. The service id, template id
 * and public key are public by design; EmailJS limits abuse with its allowed-domains setting.
 * Template params match the template used by the old portfolio.
 */
export async function sendContact({
  name,
  email,
  message,
}: ContactPayload): Promise<void> {
  const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
  const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;
  if (!serviceId || !templateId || !publicKey) {
    throw new ContactError("The contact form is not configured.", "config");
  }

  let res: Response;
  try {
    res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: {
          from_name: name,
          from_email: email,
          message,
        },
      }),
    });
  } catch {
    throw new ContactError("Network error.", "network");
  }

  if (!res.ok) {
    const reason = (await res.text().catch(() => "")).slice(0, 200);
    throw new ContactError(
      reason || `Request failed (${res.status}).`,
      "rejected",
    );
  }
}
