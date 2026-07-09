import { redirect } from "next/navigation";

export default function AgreementRedirect() {
  redirect("/onboarding/apply/payment");
}
