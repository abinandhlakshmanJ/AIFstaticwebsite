// Provider-agnostic contracts. Every external integration is hidden behind one
// of these interfaces so the concrete vendor (KYC provider, Leegality, payment
// gateway, etc.) can be swapped without touching app logic. The active
// implementation is chosen by INTEGRATION_MODE / *_PROVIDER env vars.

import type { KycChecks } from "@/lib/core/kyc/decision-engine";

// --- KYC provider ---------------------------------------------------------
export interface KycProvider {
  // Kicks off verification for an investor's submitted documents and returns
  // the per-check results. In live mode this may be async via webhook; the mock
  // resolves synchronously.
  runChecks(input: {
    investorId: string;
    fullName: string;
    pan?: string;
    documents: { type: string; storageKey: string }[];
  }): Promise<KycChecks>;
}

// --- E-sign (Leegality) ---------------------------------------------------
export interface EsignProvider {
  // Sends a document for signing, returns provider doc id + signing URL.
  sendForSigning(input: {
    investorId: string;
    signerName: string;
    signerEmail: string;
    signerPhone: string;
    documentTitle: string;
    pdf: Buffer | string; // template-rendered agreement
  }): Promise<{ providerDocId: string; signingUrl: string }>;

  // Verifies an inbound webhook signature and parses the event.
  parseWebhook(
    rawBody: string,
    signature: string,
  ): { providerDocId: string; status: "signed" | "expired" | "failed"; signedPdfUrl?: string } | null;
}

// --- Payments -------------------------------------------------------------
export interface PaymentProvider {
  // Creates a payment order (net-banking) for the onboarding fee.
  createOrder(input: {
    investorId: string;
    amountPaise: bigint;
    purpose: string;
  }): Promise<{ orderId: string; checkoutUrl: string }>;

  // Verifies an inbound payment webhook/callback.
  verifyCallback(
    payload: Record<string, unknown>,
  ): { orderId: string; status: "success" | "failed"; gatewayRef: string } | null;

  // Penny-drop bank account verification.
  verifyBankAccount(input: {
    accountNumber: string;
    ifsc: string;
  }): Promise<{ verified: boolean; beneficiaryName?: string }>;
}

// --- Comms (OTP, notifications) ------------------------------------------
export interface CommsProvider {
  sendSms(to: string, message: string): Promise<void>;
  sendEmail(to: string, subject: string, body: string): Promise<void>;
}

// --- Storage (S3) ---------------------------------------------------------
export interface StorageProvider {
  // Returns a key + a (mock) upload target. In prod this is a presigned S3 PUT.
  createUploadTarget(input: {
    investorId: string;
    type: string;
    contentType: string;
  }): Promise<{ storageKey: string; uploadUrl: string }>;

  // Time-boxed signed URL to read an object.
  getDownloadUrl(storageKey: string): Promise<string>;
}
