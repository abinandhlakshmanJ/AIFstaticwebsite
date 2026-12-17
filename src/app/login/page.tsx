import { Button, Microlabel } from "@/components/ui/primitives";
import { Logo } from "@/components/site/Logo";
import { fund } from "@/content/site";

export default function LoginPage() {
  return (
    <div className="grid min-h-screen place-items-center bg-paper-2 p-6">
      <div className="w-full max-w-md rounded-2xl border border-line bg-paper p-9 shadow-[0_8px_50px_-20px_rgba(20,34,59,0.3)]">
        <Logo height={60} />
        <div className="mt-7">
          <Microlabel>Coming Soon</Microlabel>
        </div>
        <h1 className="font-display text-3xl text-ink">
          Investor Portal — Work in Progress
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-justify">
          Our investor login portal is currently under development and will be
          available shortly. For assistance or fund enquiries, please contact
          our team directly.
        </p>

        <div className="mt-6 space-y-1.5 rounded-xl border border-line bg-paper-2 p-4 text-sm text-ink-soft">
          <div>
            <span className="font-medium text-ink">Email:</span>{" "}
            <a href={`mailto:${fund.email}`} className="hover:text-gold">
              {fund.email}
            </a>
          </div>
          <div>
            <span className="font-medium text-ink">Phone:</span> {fund.phone}
          </div>
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          <Button href="/" variant="primary">
            Back to Home
          </Button>
          <Button href="/contact" variant="outline">
            Contact Us
          </Button>
        </div>
      </div>
    </div>
  );
}
