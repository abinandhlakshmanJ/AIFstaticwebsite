import type { Metadata } from "next";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Container, Microlabel, Button } from "@/components/ui/primitives";
import { fund } from "@/content/site";

export const metadata: Metadata = { title: "Apply to Invest" };

// Onboarding entry / introduction. The multi-step wizard (details → documents →
// selfie → review → payment → agreement) is built in the next milestone and will
// live under /onboarding/apply.
export default function OnboardingIntroPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Container className="py-20 sm:py-28">
          <div className="max-w-3xl">
            <Microlabel>Apply to Invest</Microlabel>
            <h1 className="font-display text-5xl font-normal leading-[1.08] tracking-tight text-ink">
              Begin your onboarding.
            </h1>
            <p className="mt-8 text-xl font-light leading-relaxed text-ink-soft">
              Onboarding takes about 15 minutes. Keep your PAN, Aadhaar (DigiLocker),
              and latest ITR handy. The minimum commitment is {fund.minCommitmentLabel};
              a one-time onboarding fee of {fund.onboardingFeeLabel} applies.
            </p>

            <div className="mt-10 rounded-2xl border-l-2 border-gold bg-paper-2 p-6">
              <p className="text-sm leading-relaxed text-ink">
                <strong>Security:</strong> Upload your documents only here on this official
                portal. {fund.shortName} will never ask you to share your Aadhaar, PAN, ITR,
                or selfie over email, WhatsApp, or phone.
              </p>
            </div>

            <div className="mt-10 flex flex-wrap gap-4">
              <Button href="/onboarding/apply">Start application</Button>
              <Button href="/login" variant="outline">I already have an account</Button>
            </div>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
