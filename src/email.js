/**
 * Resend API email client for Cloudflare Workers.
 * Sends clean HTML + plain-text confirmation and status update emails to citizens.
 */

export async function sendEmail(env, { to, subject, html, text }) {
  if (!to) return { sent: false, reason: "no_recipient" };

  if (!env.RESEND_API_KEY) {
    console.log(`[Email] Skipping email to ${to} (${subject}) — RESEND_API_KEY not configured.`);
    return { sent: false, reason: "resend_not_configured" };
  }

  const from = env.EMAIL_FROM || "Smart Road Management <noreply@mail.prerith.dev>";

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      html,
      text,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("Resend API error:", res.status, errText);
    return { sent: false, reason: `resend_api_${res.status}`, detail: errText };
  }

  const data = await res.json().catch(() => ({}));
  return { sent: true, id: data.id || null };
}

export async function sendReportConfirmationEmail(env, { to, reportId, severity, address, trackingUrl }) {
  const subject = `Smart Road Management: Report ${reportId} received (${severity} severity)`;
  const text = [
    `Thank you for reporting a road hazard.`,
    ``,
    `Report ID: ${reportId}`,
    `Severity: ${severity}`,
    `Location: ${address}`,
    `Track progress: ${trackingUrl}`,
    ``,
    `We will email you when the city team verifies, schedules, or fixes this pothole.`,
  ].join("\n");

  const html = `
    <div style="font-family: Manrope, -apple-system, BlinkMacSystemFont, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #101820; background: #f1f3f6;">
      <div style="background: #ffffff; border-radius: 20px; padding: 28px; border: 1px solid #dce3ed;">
        <p style="font-family: monospace; font-size: 11px; color: #1468d7; margin: 0 0 8px;">SMART ROAD MANAGEMENT · REPORT RECEIVED</p>
        <h2 style="margin: 0 0 12px; font-size: 22px;">Report ${reportId} is logged</h2>
        <p style="color: #4c5a6d; font-size: 14px; line-height: 1.5; margin: 0 0 20px;">
          Our AI classified this pothole as <strong>${severity} severity</strong>. City operations teams can now review and schedule the repair.
        </p>
        <div style="background: #f1f3f6; border-radius: 12px; padding: 14px; margin-bottom: 20px; font-size: 13px;">
          <div><strong>Location:</strong> ${address}</div>
          <div style="margin-top: 6px;"><strong>Status:</strong> Reported</div>
        </div>
        <a href="${trackingUrl}" style="display: inline-block; background: #191f28; color: #ffffff; text-decoration: none; padding: 12px 22px; border-radius: 22px; font-weight: 700; font-size: 13px;">
          Track report status →
        </a>
      </div>
    </div>
  `;

  return sendEmail(env, { to, subject, text, html });
}

export async function sendStatusUpdateEmail(env, { to, reportId, status, severity, address, trackingUrl }) {
  const subject = `Smart Road Management: Report ${reportId} is now ${status}`;
  const text = [
    `Update on your road hazard report (${reportId}):`,
    ``,
    `New Status: ${status}`,
    `Severity: ${severity}`,
    `Location: ${address}`,
    `View timeline: ${trackingUrl}`,
  ].join("\n");

  const html = `
    <div style="font-family: Manrope, -apple-system, BlinkMacSystemFont, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #101820; background: #f1f3f6;">
      <div style="background: #ffffff; border-radius: 20px; padding: 28px; border: 1px solid #dce3ed;">
        <p style="font-family: monospace; font-size: 11px; color: #1468d7; margin: 0 0 8px;">SMART ROAD MANAGEMENT · STATUS UPDATE</p>
        <h2 style="margin: 0 0 12px; font-size: 22px;">Report ${reportId} is now ${status}</h2>
        <p style="color: #4c5a6d; font-size: 14px; line-height: 1.5; margin: 0 0 20px;">
          Your report at <strong>${address}</strong> (${severity} severity) has moved to <strong>${status}</strong>.
        </p>
        <a href="${trackingUrl}" style="display: inline-block; background: #191f28; color: #ffffff; text-decoration: none; padding: 12px 22px; border-radius: 22px; font-weight: 700; font-size: 13px;">
          View full timeline →
        </a>
      </div>
    </div>
  `;

  return sendEmail(env, { to, subject, text, html });
}
