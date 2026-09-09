import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/client";
import { submitDocuments } from "../actions";
import { Button } from "@/components/ui/primitives";

export default async function DocumentsPage() {
  const session = await getSession();
  if (!session || session.role !== "INVESTOR") redirect("/onboarding/apply/details");

  const investor = await prisma.investor.findFirst({ where: { userId: session.userId } });
  if (!investor) redirect("/onboarding/apply/details");

  return (
    <div>
      <h1 className="font-display text-3xl font-normal text-ink mb-2">Your documents</h1>
      <p className="text-muted mb-8">Step 2 of 8 — Upload your PAN card and latest ITR. Aadhaar is verified separately via DigiLocker.</p>

      <form action={submitDocuments} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-ink mb-1">PAN number</label>
          <input
            type="text"
            name="pan"
            required
            defaultValue={investor.pan ?? ""}
            placeholder="ABCDE1234F"
            maxLength={10}
            className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm font-mono uppercase text-ink placeholder:text-muted focus:border-gold focus:outline-none"
          />
        </div>

        <div className="rounded-xl border border-line bg-paper-2 p-4 space-y-5">
          <p className="text-xs font-semibold text-muted uppercase tracking-wide">Document Uploads</p>

          <div>
            <label className="block text-sm font-medium text-ink mb-1">PAN Card</label>
            <p className="text-xs text-muted mb-2">PDF or image, max 5 MB</p>
            <input
              type="file"
              name="panFile"
              accept=".pdf,image/*"
              required
              className="w-full text-sm text-ink file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-gold/10 file:text-gold hover:file:bg-gold/20 cursor-pointer focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink mb-1">Latest ITR (Income Tax Return)</label>
            <p className="text-xs text-muted mb-2">ITR-1 or ITR-2 acknowledgement, max 5 MB</p>
            <input
              type="file"
              name="itrFile"
              accept=".pdf,image/*"
              required
              className="w-full text-sm text-ink file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-gold/10 file:text-gold hover:file:bg-gold/20 cursor-pointer focus:outline-none"
            />
          </div>
        </div>

        <div className="rounded-xl border border-line bg-paper-2 px-4 py-3 text-xs text-muted">
          Aadhaar will be fetched in the next step via DigiLocker — you will not need to enter the number here.
        </div>

        <Button type="submit">Save and continue to Aadhaar</Button>
      </form>
    </div>
  );
}
