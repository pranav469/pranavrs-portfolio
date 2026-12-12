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
 * Posts one email through EmailJS straight from the browser. The service id, template id and
 * public key are public by design; EmailJS limits abuse with its allowed-domains setting.
 */
async function sendTemplate(
  templateId: string | undefined,
  params: Record<string, string>,
): Promise<void> {
  const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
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
        template_params: params,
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

/** Sends the contact form. Template params match the template used by the old portfolio. */
export function sendContact({
  name,
  email,
  message,
}: ContactPayload): Promise<void> {
  return sendTemplate(process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID, {
    from_name: name,
    from_email: email,
    message,
  });
}

/**
 * Sends the "someone opened the portfolio" notification. Uses its own template when
 * NEXT_PUBLIC_EMAILJS_VISIT_TEMPLATE_ID is set, otherwise the contact template.
 */
export function sendVisit(params: {
  from_name: string;
  message: string;
}): Promise<void> {
  return sendTemplate(
    process.env.NEXT_PUBLIC_EMAILJS_VISIT_TEMPLATE_ID ||
      process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID,
    { ...params, from_email: "visitor@noreply.local" },
  );
}
