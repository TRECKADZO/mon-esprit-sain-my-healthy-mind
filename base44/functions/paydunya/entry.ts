import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const PAYDUNYA_API = "https://app.paydunya.com/api/v1";

// Catalogue de tarifs côté serveur : le montant facturé n'est jamais fourni par le client
const PRICE_PER_EMPLOYEE = 1200;
const EMPLOYEE_TIERS = {
  "10-50": 25,
  "51-100": 75,
  "101-250": 200,
  "251-500": 400,
  "500+": 800
};

function paydunyaAuthHeader() {
  const publicKey = Deno.env.get("PAYDUNYA_PUBLIC_KEY");
  const privateKey = Deno.env.get("PAYDUNYA_PRIVATE_KEY");
  if (!publicKey || !privateKey) return null;
  return `Basic ${btoa(`${publicKey}:${privateKey}`)}`;
}

export default async function (req) {
  const base44 = createClientFromRequest(req);

  try {
    const rawBody = await req.text();
    let body;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return Response.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const { action } = body;

    if (action === "create_invoice") {
      return await handleCreateInvoice(base44, body);
    } else if (action === "webhook") {
      return await handleWebhook(base44, body, rawBody, req);
    }

    return Response.json({ error: "Unknown action" }, { status: 400 });
  } catch (error) {
    console.error("[Paydunya] Error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

async function handleCreateInvoice(base44, body) {
  const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { planType, isAnnual, organizationName, organizationId, employeeCount } = body;

  const authHeader = paydunyaAuthHeader();
  if (!authHeader) {
    return Response.json({ error: "Paydunya keys not configured" }, { status: 500 });
  }

  const normalizeTier = (value) => String(value || "").replace(/[–—]/g, "-").trim();
  const tierSize = EMPLOYEE_TIERS[normalizeTier(employeeCount)];
  const isAnnualBilling = isAnnual === true || isAnnual === "true";

  if (planType !== "enterprise" || !tierSize) {
    return Response.json({ error: "Invalid plan or employee count" }, { status: 400 });
  }

  if (!organizationId) {
    return Response.json({ error: "organizationId is required" }, { status: 400 });
  }

  const organizations = await base44.asServiceRole.entities.Organization.filter({ id: organizationId });
  const organization = organizations && organizations[0];

  if (!organization) {
    return Response.json({ error: "Organization not found" }, { status: 404 });
  }

  const isOrgAdmin =
    user.role === "admin" ||
    organization.admin_email === user.email ||
    organization.created_by_id === user.id;

  if (!isOrgAdmin) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const amount = tierSize * PRICE_PER_EMPLOYEE * (isAnnualBilling ? 12 : 1);
  const billingLabel = isAnnualBilling ? "Annuel" : "Mensuel";
  const organizationLabel = organization.name || organizationName;

  // Référence de facture propre à cette facture : jamais réutilisée ni devinable
  const reference = `ORG-${organizationId}-${crypto.randomUUID().slice(0, 8)}`;

  const invoiceData = {
    invoice: {
      number: reference,
      description: `Forfait Entreprise ${organizationLabel} - ${billingLabel}`,
      total_amount: amount,
      partially_paid_amount: 0,
      items: [
        {
          name: `Forfait Entreprise ${billingLabel}`,
          quantity: 1,
          unit_price: amount,
          total_price: amount
        }
      ],
      client: {
        email: user.email,
        name: user.full_name || "Client"
      }
    },
    store: {
      name: "Mon Esprit Sain",
      website_url: "https://monespritsain.app"
    }
  };

  try {
    const invoiceResponse = await fetch(`${PAYDUNYA_API}/invoices/`, {
      method: "POST",
      headers: {
        "Authorization": authHeader,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(invoiceData),
      signal: AbortSignal.timeout(15000)
    });

    const invoiceResult = await invoiceResponse.json();
    console.log("[Paydunya] Invoice created:", invoiceResult);

    if (!invoiceResponse.ok) {
      throw new Error(`Invoice creation failed: ${invoiceResult.message}`);
    }

    // Organisation en attente, avec le montant attendu conservé côté serveur
    await base44.asServiceRole.entities.Organization.update(organizationId, {
      status: "pending_payment",
      pending_invoice: {
        reference,
        token: invoiceResult.token,
        amount,
        currency: "XOF",
        created_at: new Date().toISOString()
      }
    });

    return Response.json({
      success: true,
      invoiceToken: invoiceResult.token,
      invoiceUrl: invoiceResult.url,
      amount: amount,
      currency: "XOF"
    });
  } catch (error) {
    console.error("[Paydunya] Invoice creation error:", error);
    return Response.json({ error: error.message }, { status: 400 });
  }
}

async function handleWebhook(base44, body, rawBody, req) {
  const webhookSecret = Deno.env.get("PAYDUNYA_WEBHOOK_SECRET");

  if (!webhookSecret) {
    console.error("[Paydunya] Webhook secret not configured — rejecting webhook");
    return Response.json({ error: "Webhook secret not configured" }, { status: 500 });
  }

  // Verify HMAC-SHA256 signature to prevent forged payment confirmations
  const signatureHeader =
    req.headers.get("PAYDUNYA-SIG") ||
    req.headers.get("X-Paydunya-Signature") ||
    req.headers.get("Paydunya-Signature");

  if (!signatureHeader) {
    console.error("[Paydunya] Missing webhook signature header");
    return Response.json({ error: "Missing signature" }, { status: 401 });
  }

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(webhookSecret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const computedBuf = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(rawBody));
  const computedHex = Array.from(new Uint8Array(computedBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  // Timing-safe comparison
  const sigBytes = new TextEncoder().encode(signatureHeader);
  const compBytes = new TextEncoder().encode(computedHex);
  if (sigBytes.length !== compBytes.length) {
    console.error("[Paydunya] Invalid webhook signature (length mismatch)");
    return Response.json({ error: "Invalid signature" }, { status: 401 });
  }
  let diff = 0;
  for (let i = 0; i < sigBytes.length; i++) {
    diff |= sigBytes[i] ^ compBytes[i];
  }
  if (diff !== 0) {
    console.error("[Paydunya] Invalid webhook signature");
    return Response.json({ error: "Invalid signature" }, { status: 401 });
  }

  // Le corps du webhook ne sert qu'à identifier la facture : ni le statut ni le montant
  // ne sont acceptés comme preuve de paiement.
  const token = typeof body?.token === "string" ? body.token.trim() : "";
  if (!token) {
    return Response.json({ error: "Missing invoice token" }, { status: 400 });
  }

  const pendingOrgs = await base44.asServiceRole.entities.Organization.filter({
    status: "pending_payment"
  });
  const organization = (pendingOrgs || []).find(
    (org) => org.pending_invoice && org.pending_invoice.token === token
  );

  // Facture inconnue, déjà traitée ou organisation déjà active : rien à activer
  if (!organization) {
    console.warn("[Paydunya] No pending organization for invoice token", { token });
    return Response.json({ success: true, ignored: true });
  }

  const authHeader = paydunyaAuthHeader();
  if (!authHeader) {
    console.error("[Paydunya] Keys not configured — cannot confirm payment");
    return Response.json({ error: "Paydunya keys not configured" }, { status: 500 });
  }

  // Source de vérité : confirmation auprès de Paydunya
  let confirmation;
  try {
    const confirmResponse = await fetch(
      `${PAYDUNYA_API}/checkout-invoice/confirm/${encodeURIComponent(token)}`,
      { headers: { Authorization: authHeader }, signal: AbortSignal.timeout(15000) }
    );
    if (!confirmResponse.ok) {
      console.error("[Paydunya] Invoice confirmation failed", confirmResponse.status);
      return Response.json({ error: "Confirmation unavailable" }, { status: 502 });
    }
    confirmation = await confirmResponse.json();
  } catch (error) {
    console.error("[Paydunya] Invoice confirmation error:", error);
    return Response.json({ error: "Confirmation unavailable" }, { status: 502 });
  }

  const confirmedStatus = confirmation?.status || confirmation?.invoice?.status;
  if (confirmedStatus !== "completed") {
    console.log("[Paydunya] Invoice not completed yet:", confirmedStatus);
    return Response.json({ success: true, pending: true });
  }

  const paidAmount = Number(
    confirmation?.invoice?.total_amount ?? confirmation?.total_amount ?? 0
  );
  const expectedAmount = Number(organization.pending_invoice.amount || 0);

  if (!expectedAmount || !Number.isFinite(paidAmount) || paidAmount < expectedAmount) {
    console.error("[Paydunya] Amount mismatch — activation refused", {
      organizationId: organization.id,
      expectedAmount,
      paidAmount
    });
    return Response.json({ error: "Amount mismatch" }, { status: 409 });
  }

  const paidAt = new Date().toISOString();

  await base44.asServiceRole.entities.Organization.update(organization.id, {
    status: "active",
    subscription_starts_at: paidAt,
    pending_invoice: {
      ...organization.pending_invoice,
      paid_amount: paidAmount,
      paid_at: paidAt
    }
  });

  console.log("[Paydunya] Organization activated:", organization.id);

  try {
    await base44.asServiceRole.integrations.Core.SendEmail({
      to: organization.company_email,
      subject: `Abonnement confirmé — ${organization.company_name}`,
      body: `Bonjour,\n\nVotre abonnement au Forfait Entreprise a bien été confirmé.\n\nCode d'invitation: ${organization.invitation_code}\n\nVous pouvez commencer à inviter vos employés!\n\nMon Esprit Sain`
    });
  } catch (error) {
    console.error("[Paydunya] Confirmation email failed:", error);
  }

  return Response.json({ success: true, message: "Payment confirmed and organization activated" });
}