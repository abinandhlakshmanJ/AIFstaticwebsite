import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/client";

const STEP_MAP: Record<string, string> = {
  details: "/onboarding/apply/details",
  documents: "/onboarding/apply/documents",
  selfie: "/onboarding/apply/selfie",
  review: "/onboarding/apply/review",
  kyc: "/onboarding/apply/kyc",
  commitment: "/onboarding/apply/commitment",
  payment: "/onboarding/apply/payment",
  agreement: "/onboarding/apply/agreement",
  done: "/onboarding/apply/done",
};

export default async function OnboardingApplyIndex() {
  const session = await getSession();

  if (!session) redirect("/onboarding/apply/details");

  if (session.role !== "INVESTOR") redirect("/admin");

  const investor = await prisma.investor.findFirst({ where: { userId: session.userId } });
  if (!investor) redirect("/onboarding/apply/details");

  const progress = await prisma.onboardingProgress.findFirst({ where: { investorId: investor.id } });
  const step = progress?.currentStep ?? "details";
  redirect(STEP_MAP[step] ?? "/onboarding/apply/details");
}
