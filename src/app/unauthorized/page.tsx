import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="grid min-h-screen place-items-center p-8 text-center">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Access denied</h1>
        <p className="mt-3 text-muted">
          You don&apos;t have permission to view this page.
        </p>
        <Link href="/" className="mt-6 inline-block text-sm font-semibold text-ink underline">
          Return home
        </Link>
      </div>
    </div>
  );
}
