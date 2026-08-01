import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  businessName: z.string().trim().min(2).max(100),
  email: z.email().max(160),
  phone: z.string().trim().max(30).optional().default(""),
  city: z.string().trim().min(2).max(80),
  businessType: z.string().trim().min(2).max(80),
  salesChannel: z.string().trim().max(160).optional().default(""),
  message: z.string().trim().max(1000).optional().default(""),
  consent: z.literal(true),
  website: z.string().max(0).optional().default(""),
  startedAt: z.number().int().positive(),
});

const attempts = new Map<string, number[]>();
const RATE_LIMIT_WINDOW = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;

function isRateLimited(key: string) {
  const now = Date.now();
  const recent = (attempts.get(key) || []).filter(
    (timestamp) => timestamp > now - RATE_LIMIT_WINDOW,
  );
  recent.push(now);
  attempts.set(key, recent);
  return recent.length > RATE_LIMIT_MAX;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function row(label: string, value: string) {
  if (!value) return "";
  return `<tr><td style="padding:9px 14px;color:#68756d;border-bottom:1px solid #e7e4dc">${escapeHtml(label)}</td><td style="padding:9px 14px;color:#17231d;font-weight:600;border-bottom:1px solid #e7e4dc">${escapeHtml(value)}</td></tr>`;
}

async function resendRequest(
  path: string,
  apiKey: string,
  payload: Record<string, unknown>,
  idempotencyKey?: string,
) {
  return fetch(`https://api.resend.com${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    },
    body: JSON.stringify(payload),
  });
}

export async function POST(request: NextRequest) {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 20_000) {
    return NextResponse.json({ message: "La demande est trop volumineuse." }, { status: 413 });
  }

  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const rateLimitKey = forwardedFor || "unknown";
  if (isRateLimited(rateLimitKey)) {
    return NextResponse.json(
      { message: "Trop de tentatives. Réessayez dans quelques minutes." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Le formulaire est invalide." }, { status: 400 });
  }

  const result = schema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { message: "Vérifiez les champs obligatoires et votre adresse e-mail." },
      { status: 400 },
    );
  }

  const lead = result.data;
  if (Date.now() - lead.startedAt < 1_000) {
    return NextResponse.json({ message: "Le formulaire n’a pas pu être validé." }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  const notificationEmail = process.env.PRELAUNCH_NOTIFICATION_EMAIL?.trim();

  if (!apiKey || !from || !notificationEmail) {
    console.error("Configuration Resend incomplète pour le formulaire de pré-lancement.");
    return NextResponse.json(
      { message: "Le formulaire est momentanément indisponible. Écrivez-nous à bonjour@sunushop.sn." },
      { status: 503 },
    );
  }

  const submittedAt = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Africa/Dakar",
  }).format(new Date());

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:680px;margin:auto;padding:28px;background:#f7f4ec">
      <div style="padding:28px;border-radius:20px;background:#ffffff">
        <p style="margin:0 0 8px;color:#b84d2d;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.12em">Nouveau prospect · Programme pilote</p>
        <h1 style="margin:0 0 24px;color:#173f2e;font-size:28px">${escapeHtml(lead.businessName)}</h1>
        <table style="width:100%;border-collapse:collapse;font-size:14px">
          ${row("Nom", lead.name)}
          ${row("E-mail", lead.email)}
          ${row("Téléphone / WhatsApp", lead.phone)}
          ${row("Ville", lead.city)}
          ${row("Activité", lead.businessType)}
          ${row("Canaux actuels", lead.salesChannel)}
          ${row("Besoin principal", lead.message)}
          ${row("Reçu le", submittedAt)}
        </table>
        <p style="margin:24px 0 0;color:#68756d;font-size:12px">Consentement de contact recueilli depuis le formulaire SunuShop.</p>
      </div>
    </div>
  `;

  const segmentId = process.env.RESEND_PRELAUNCH_SEGMENT_ID?.trim();
  const contactPayload: Record<string, unknown> = {
    email: lead.email,
    unsubscribed: false,
    ...(segmentId ? { segments: [{ id: segmentId }] } : {}),
  };

  const crmIngestUrl = process.env.PRELAUNCH_CRM_INGEST_URL?.trim();
  const crmIngestSecret = process.env.PRELAUNCH_INGEST_SECRET?.trim();
  const crmRequest = crmIngestUrl && crmIngestSecret
    ? fetch(crmIngestUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-sunushop-ingest-secret": crmIngestSecret,
        },
        body: JSON.stringify({
          name: lead.name,
          businessName: lead.businessName,
          email: lead.email,
          phone: lead.phone,
          city: lead.city,
          businessType: lead.businessType,
          salesChannel: lead.salesChannel,
          message: lead.message,
          submittedAt: new Date().toISOString(),
        }),
        signal: AbortSignal.timeout(5_000),
      }).catch((error: unknown) => {
        console.error("La synchronisation du suivi commercial est indisponible.", {
          cause: error instanceof Error ? error.message : "Erreur inconnue",
        });
        return null;
      })
    : Promise.resolve(null);

  const [emailResponse, contactResponse, crmResponse] = await Promise.all([
    resendRequest(
      "/emails",
      apiKey,
      {
        from,
        to: [notificationEmail],
        reply_to: lead.email,
        subject: `[Pré-lancement] ${lead.businessName} · ${lead.city}`,
        html,
        text: [
          "Nouvelle candidature au programme pilote SunuShop",
          `Commerce : ${lead.businessName}`,
          `Nom : ${lead.name}`,
          `E-mail : ${lead.email}`,
          `Téléphone : ${lead.phone || "Non renseigné"}`,
          `Ville : ${lead.city}`,
          `Activité : ${lead.businessType}`,
          `Canaux : ${lead.salesChannel || "Non renseigné"}`,
          `Besoin : ${lead.message || "Non renseigné"}`,
          `Reçu le : ${submittedAt}`,
        ].join("\n"),
        tags: [{ name: "source", value: "prelaunch_form" }],
      },
      `prelaunch-${crypto.randomUUID()}`,
    ),
    resendRequest("/contacts", apiKey, contactPayload),
    crmRequest,
  ]);

  if (!contactResponse.ok && contactResponse.status !== 409) {
    console.error("Le contact Resend n’a pas été enregistré.", await contactResponse.text());
  }

  if (crmResponse && !crmResponse.ok) {
    console.error("La candidature n’a pas été transmise au suivi commercial.", {
      status: crmResponse.status,
      requestId: crmResponse.headers.get("x-request-id"),
    });
  }

  if (!emailResponse.ok) {
    console.error("La notification Resend n’a pas été envoyée.", await emailResponse.text());
    return NextResponse.json(
      { message: "L’envoi a échoué. Réessayez ou écrivez à bonjour@sunushop.sn." },
      { status: 502 },
    );
  }

  return NextResponse.json({
    message: "Merci ! Votre candidature a bien été reçue. Nous revenons vers vous rapidement.",
  });
}
