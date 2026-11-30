import { Resend } from "resend";

export interface EmailDispatchParams {
  to: string;
  subject: string;
  heading: string;
  eyebrow: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
  projectName?: string;
}

export interface EmailDispatchResult {
  sentViaResend: boolean;
  providerId: string | null;
  status: "sent" | "demo_captured" | "failed";
  error?: string;
  html: string;
}

function buildLuxuryEmailHtml(params: EmailDispatchParams): string {
  const brand = params.projectName || "The Aurelia Crown";
  const ctaBlock =
    params.ctaLabel && params.ctaUrl
      ? `<div style="margin:28px 0;">
           <a href="${params.ctaUrl}" style="display:inline-block;padding:13px 26px;border-radius:999px;background:linear-gradient(135deg,#e8cfa0,#b5894f);color:#090b10;font-weight:700;font-size:14px;text-decoration:none;letter-spacing:0.06em;text-transform:uppercase;">
             ${params.ctaLabel}
           </a>
         </div>`
      : "";

  return `<!doctype html>
<html>
  <body style="margin:0;padding:32px 16px;background:#07090d;font-family:'Helvetica Neue',Arial,sans-serif;color:#f4efe6;">
    <div style="max-width:600px;margin:0 auto;background:linear-gradient(160deg,#141923,#0b0f17);border:1px solid rgba(217,185,124,0.32);border-radius:20px;padding:32px;">
      <div style="font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#d9b97c;margin-bottom:8px;">
        ${params.eyebrow} &bull; ${brand}
      </div>
      <h1 style="margin:0 0 18px;font-size:24px;font-weight:600;color:#f4efe6;line-height:1.25;">
        ${params.heading}
      </h1>
      <div style="font-size:14px;line-height:1.7;color:rgba(244,239,230,0.82);">
        ${params.bodyHtml}
      </div>
      ${ctaBlock}
      <div style="margin-top:28px;padding-top:18px;border-top:1px solid rgba(255,255,255,0.1);font-size:12px;color:rgba(244,239,230,0.5);">
        Automated notification from ${brand}. Configurable showcase &amp; pre-booking platform.
      </div>
    </div>
  </body>
</html>`;
}

export async function dispatchTransactionalEmail(
  params: EmailDispatchParams
): Promise<EmailDispatchResult> {
  const html = buildLuxuryEmailHtml(params);
  const apiKey = process.env.RESEND_API_KEY;
  const from =
    process.env.RESEND_FROM_EMAIL || "Residence Concierge <onboarding@resend.dev>";

  if (!apiKey) {
    return {
      sentViaResend: false,
      providerId: `demo-mail-${Date.now()}`,
      status: "demo_captured",
      html,
    };
  }

  try {
    const resend = new Resend(apiKey);
    const response = await resend.emails.send({
      from,
      to: params.to,
      subject: params.subject,
      html,
    });
    if (response.error) {
      return {
        sentViaResend: false,
        providerId: null,
        status: "failed",
        error: response.error.message,
        html,
      };
    }
    return {
      sentViaResend: true,
      providerId: response.data?.id ?? null,
      status: "sent",
      html,
    };
  } catch (err) {
    return {
      sentViaResend: false,
      providerId: null,
      status: "failed",
      error: err instanceof Error ? err.message : "Email dispatch failed",
      html,
    };
  }
}
