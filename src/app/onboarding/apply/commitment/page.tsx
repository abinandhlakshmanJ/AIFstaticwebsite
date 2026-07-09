import { redirect } from "next/navigation";

export default function CommitmentRedirect() {
  redirect("/onboarding/apply/payment");
}
