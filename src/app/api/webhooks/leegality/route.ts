import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import { getEsignProvider } from "@/lib/integrations/leegality";

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    // Leegality usually sends signature in x-leegality-signature or a similar custom header
    // We'll check common ones or standard 'signature'
    const signature = request.headers.get("x-leegality-signature") || 
                      request.headers.get("signature") || "";

    const esignProvider = getEsignProvider();
    const event = esignProvider.parseWebhook(rawBody, signature);

    if (!event) {
      // Return 400 if signature is invalid or payload cannot be parsed
      return NextResponse.json({ error: "Invalid webhook payload or signature" }, { status: 400 });
    }

    // Process the event
    if (event.status === "signed") {
      const agreement = await prisma.agreement.findFirst({
        where: { providerDocId: event.providerDocId }
      });

      if (!agreement) {
        return NextResponse.json({ error: "Agreement not found" }, { status: 404 });
      }

      await prisma.agreement.update({
        where: { id: agreement.id },
        data: {
          signStatus: "signed",
          signedAt: new Date(),
          signedPdfKey: event.signedPdfUrl || agreement.signedPdfKey, // Ideally, we'd download and put to S3 here
        }
      });

      // Update commitment
      await prisma.commitment.update({
        where: { investorId: agreement.investorId },
        data: { signed: true },
      });

      // Check if payment is also settled — if so, activate the investor
      const payment = await prisma.payment.findFirst({
        where: {
          investorId: agreement.investorId,
          purpose: "onboarding_fee",
          status: { in: ["SUCCESS", "CHEQUE_CLEARED"] },
        },
      });

      if (payment) {
        await prisma.investor.update({
          where: { id: agreement.investorId },
          data: { status: "ACTIVE" },
        });
      }

      await prisma.onboardingProgress.update({
        where: { investorId: agreement.investorId },
        data: { currentStep: "done" },
      });
    } else if (event.status === "expired" || event.status === "failed") {
      const agreement = await prisma.agreement.findFirst({
        where: { providerDocId: event.providerDocId }
      });

      if (agreement) {
        await prisma.agreement.update({
          where: { id: agreement.id },
          data: { signStatus: event.status }
        });
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });

  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
