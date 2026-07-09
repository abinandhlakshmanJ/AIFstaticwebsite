import type { EsignProvider } from "@/lib/integrations/types";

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

// TODO(live): real Leegality adapter with HMAC webhook signature verification
// using LEEGALITY_WEBHOOK_SECRET.
export function getEsignProvider(): EsignProvider {
  return mockEsign;
}
