import { redirect } from "next/navigation";

export default function DashboardRedirect({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  // Redirect immediately - searchParams is a promise in Next 16 but redirect() is synchronous
  redirect("/client");
}
