import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const PAYDUNYA_API = "https://app.paydunya.com/api/v1";

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  
  try {
    const rawBody = await req.text();
    const body = JSON.parse(rawBody);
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
});

async function handleCreateInvoice(base44, body) {
  const user = await base44.auth.me();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { planType, isAnnual, organizationName, organizationId, employeeCount } = body;
  const publicKey = Deno.env.get("PAYDUNYA_PUBLIC_KEY");
  const privateKey = Deno.env.get("PAYDUNYA_PRIVATE_KEY");

  if (!publicKey || !privateKey) {
    return Response.json({ error: "Paydunya keys not configured" }, { status: 500 });
  }

  // Catalogue de tarifs côté serveur : le montant facturé n'est jamais fourni par le client
  const PRICE_PER_EMPLOYEE = 1200;
  const EMPLOYEE_TIERS = {
    "10-50": 25,
    "51-100": 75,
    "101-250": 200,
    "251-500": 400,
    "500+": 800
  };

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

  // Créer une facture Paydunya
  const invoiceData = {
    invoice: {
      number: `ORG-${organizationId || Date.now()}`,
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
    const auth = btoa(`${publicKey}:${privateKey}`);
    const invoiceResponse = await fetch(`${PAYDUNYA_API}/invoices/`, {
      method: "POST",
      headers: {
        "Authorization": `Basic ${auth}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(invoiceData)
    });

    const invoiceResult = await invoiceResponse.json();
    console.log("[Paydunya] Invoice created:", invoiceResult);

    if (!invoiceResponse.ok) {
      throw new Error(`Invoice creation failed: ${invoiceResult.message}`);
    }

    // Marquer l'organisation en attente de paiement (organisation déjà validée plus haut)
    await base44.asServiceRole.entities.Organization.update(organizationId, {
      status: "pending_payment"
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

  const { token, status, reference } = body;
  console.log("[Paydunya] Webhook verified:", { token, status, reference });

  if (status === "completed" || status === "confirmed") {
    // Paiement confirmé
    // Chercher l'organisation associée et activer son statut
    try {
      const orgs = await base44.asServiceRole.entities.Organization.filter({ 
        status: "pending_payment"
      });

      // Trouver l'org basée sur la référence
      for (const org of orgs) {
        if (org.id.includes(reference) || reference.includes(org.id)) {
          await base44.asServiceRole.entities.Organization.update(org.id, {
            status: "active",
            subscription_starts_at: new Date().toISOString()
          });

          console.log("[Paydunya] Organization activated:", org.id);
          
          // Envoyer un email de confirmation
          await base44.asServiceRole.integrations.Core.SendEmail({
            to: org.company_email,
            subject: `Abonnement confirmé — ${org.company_name}`,
            body: `Bonjour,\n\nVotre abonnement au Forfait Entreprise a bien été confirmé.\n\nCode d'invitation: ${org.invitation_code}\n\nVous pouvez commencer à inviter vos employés!\n\nMon Esprit Sain`
          });

          return Response.json({ success: true, message: "Payment confirmed and organization activated" });
        }
      }
    } catch (error) {
      console.error("[Paydunya] Webhook processing error:", error);
    }
  }

  return Response.json({ success: true });
}