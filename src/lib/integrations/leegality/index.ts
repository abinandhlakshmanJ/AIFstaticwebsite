import type { EsignProvider } from "@/lib/integrations/types";
import crypto from "crypto";

// Mock Leegality adapter. sendForSigning returns an internal signing URL the dev
// UI uses to simulate the investor signing; parseWebhook accepts the mock event.
const mockEsign: EsignProvider = {
  async sendForSigning({ investorId }) {
    const providerDocId = `mock_doc_${investorId}_${Date.now()}`;
    return {
      providerDocId,
      signingUrl: `/onboarding/agreement/mock-sign?doc=${providerDocId}`,
    };
  },

  parseWebhook(rawBody) {
    try {
      const evt = JSON.parse(rawBody) as {
        providerDocId?: string;
        status?: string;
        signedPdfUrl?: string;
      };
      if (!evt.providerDocId) return null;
      const status =
        evt.status === "signed"
          ? "signed"
          : evt.status === "expired"
            ? "expired"
            : "failed";
      return {
        providerDocId: evt.providerDocId,
        status,
        signedPdfUrl: evt.signedPdfUrl,
      };
    } catch {
      return null;
    }
  },
};

const liveEsign: EsignProvider = {
  async sendForSigning({
    investorId,
    signerName,
    signerEmail,
    signerPhone,
    documentTitle,
    pdf,
  }) {
    const apiKey = process.env.LEEGALITY_API_KEY?.trim();
    const apiBase = process.env.LEEGALITY_API_BASE?.trim();
    if (!apiKey || !apiBase) throw new Error("Leegality API credentials missing in .env");

    const pdfBase64 = Buffer.isBuffer(pdf) ? pdf.toString("base64") : pdf;

    // Sanitize and format phone number (Leegality expects country code, e.g., +91)
    let formattedPhone = signerPhone.replace(/[^0-9+]/g, "");
    if (formattedPhone.length === 10) {
      formattedPhone = `+91${formattedPhone}`;
    } else if (formattedPhone.length > 10 && !formattedPhone.startsWith("+")) {
      formattedPhone = `+${formattedPhone}`;
    }

    // Leegality Workflow API (Example Payload)
    // Note: Actual Leegality payload may require specific profileId or irn parameters
    // depending on the exact account configuration.
    const payloads = [
      {
        file: {
          name: `${documentTitle}.pdf`,
          file: pdfBase64,
        },
        invitees: [
          {
            name: signerName,
            email: signerEmail,
            phone: formattedPhone,
          },
        ],
      },
      {
        profileId: "oiZJwx2",
        file: {
          name: `${documentTitle}.pdf`,
          file: pdfBase64,
        },
        invitees: [
          {
            name: signerName,
            email: signerEmail,
            phone: formattedPhone,
          },
        ],
      }
    ];

    const profileId = process.env.LEEGALITY_PROFILE_ID?.trim() || "oiZJwx2";
    const targetUrl = `${apiBase}/sign/request`;
    console.log(`[Leegality V3.0] Sending POST request to ${targetUrl}`);

    const fileObj: Record<string, any> = {
      name: documentTitle.replace(/[^a-zA-Z0-9_+|:(),._@[\]\-]/g, "_"),
      file: pdfBase64,
    };

    const payload = {
      profileId: profileId,
      file: fileObj,
      invitees: [
        {
          name: signerName,
          email: signerEmail,
          phone: formattedPhone,
        },
      ],
    };

    const res = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "X-Auth-Token": apiKey,
      },
      body: JSON.stringify(payload),
    });

    const responseText = await res.text();
    console.log(`[Leegality V3.0] Response Status: ${res.status}, Body: "${responseText}"`);

    if (!res.ok) {
      throw new Error(`Failed to send document to Leegality [HTTP ${res.status}]: ${res.statusText} - ${responseText}`);
    }

    const data = JSON.parse(responseText);

    if (data.status === 0) {
      const errMsgs = data.messages?.map((m: any) => m.message).join(", ") || "Workflow error";
      throw new Error(`Leegality API Error: ${errMsgs}`);
    }

    const documentId = data.data?.documentId;
    const signingUrl = data.data?.invitations?.[0]?.signUrl || data.data?.invitees?.[0]?.signUrl;

    if (!documentId || !signingUrl) {
      throw new Error("Invalid response structure from Leegality API v3.0");
    }

    return {
      providerDocId: documentId,
      signingUrl: signingUrl,
    };
  },

  parseWebhook(rawBody, signature) {
    const secret = process.env.LEEGALITY_WEBHOOK_SECRET;
    if (!secret) throw new Error("LEEGALITY_WEBHOOK_SECRET is missing");

    // Verify HMAC SHA256 Signature
    // Leegality sends the signature in a header, hashed with the secret (Private Salt).
    const hash = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
    
    // In production, compare safely
    if (hash !== signature) {
      console.error("Webhook signature mismatch", { expected: hash, actual: signature });
      return null;
    }

    try {
      const evt = JSON.parse(rawBody);
      
      // Leegality standard webhook events
      const documentId = evt.data?.documentId;
      const state = evt.data?.state; // e.g. "COMPLETED", "EXPIRED", "DECLINED"
      const signedPdfUrl = evt.data?.auditTrail; // or document URL depending on payload

      if (!documentId) return null;

      let status: "signed" | "expired" | "failed" = "failed";
      if (state === "COMPLETED") {
        status = "signed";
      } else if (state === "EXPIRED") {
        status = "expired";
      }

      return {
        providerDocId: documentId,
        status,
        signedPdfUrl,
      };
    } catch (e) {
      console.error("Failed to parse Leegality webhook:", e);
      return null;
    }
  },
};

export function getEsignProvider(): EsignProvider {
  return process.env.INTEGRATION_MODE?.trim() === "live" ? liveEsign : mockEsign;
}
