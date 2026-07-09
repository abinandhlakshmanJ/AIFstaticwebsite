import type { PaymentProvider } from "@/lib/integrations/types";

// Mock payment gateway. createOrder returns an internal checkout URL that the
// dev UI uses to simulate a net-banking success/failure.
const mockPayments: PaymentProvider = {
  async createOrder({ investorId, purpose }) {
    const orderId = `mock_order_${investorId}_${Date.now()}`;
    return {
      orderId,
      checkoutUrl: `/onboarding/payment/mock-checkout?order=${orderId}&purpose=${purpose}`,
    };
  },

  verifyCallback(payload) {
    const orderId = String(payload.orderId ?? "");
    const status = payload.status === "success" ? "success" : "failed";
    if (!orderId) return null;
    return { orderId, status, gatewayRef: `mock_ref_${orderId}` };
  },

  async verifyBankAccount({ ifsc }) {
    // Mock penny-drop: any well-formed IFSC verifies.
    const verified = /^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc.toUpperCase());
    return { verified, beneficiaryName: verified ? "Verified Account Holder" : undefined };
  },
};

// TODO(live): Razorpay/PayU adapter — net-banking first.
export function getPaymentProvider(): PaymentProvider {
  switch (process.env.PAYMENT_PROVIDER) {
    case "mock":
    default:
      return mockPayments;
  }
}
