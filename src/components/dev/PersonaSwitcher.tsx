"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const PERSONAS = [
  { label: "Client — Active", email: "client.active@example.com", href: "/client" },
  { label: "Client — KYC Review", email: "client.kyc@example.com", href: "/client" },
  { label: "Client — Payment", email: "client.payment@example.com", href: "/onboarding/apply/payment" },
  { label: "KYC Ops", email: "agent@aionionmsf.in", href: "/kyc" },
  { label: "Ops", email: "ops@aionionmsf.in", href: "/admin" },
  { label: "Finance", email: "finance@aionionmsf.in", href: "/admin/payments" },
  { label: "Admin", email: "admin@aionionmsf.in", href: "/admin" },
];

export function PersonaSwitcher() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function switchTo(email: string, href: string) {
    setBusy(true);
    try {
      await fetch("/api/dev/persona", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      router.push(href);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      style={{
        background: "#1a1a2e",
        borderBottom: "1px solid #2d2d4a",
        padding: "6px 16px",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        flexWrap: "wrap",
        fontSize: "11px",
        fontFamily: "monospace",
        zIndex: 9999,
        position: "sticky",
        top: 0,
      }}
    >
      <span style={{ color: "#c2974c", fontWeight: 700, marginRight: 4 }}>
        ⚡ DEMO
      </span>
      {PERSONAS.map((p) => (
        <button
          key={p.email}
          onClick={() => switchTo(p.email, p.href)}
          disabled={busy}
          style={{
            background: "rgba(194,151,76,0.15)",
            border: "1px solid rgba(194,151,76,0.4)",
            color: "#d8bd85",
            borderRadius: "4px",
            padding: "2px 8px",
            cursor: busy ? "not-allowed" : "pointer",
            fontSize: "11px",
            fontFamily: "monospace",
          }}
        >
          {p.label}
        </button>
      ))}
      <span style={{ color: "#555", marginLeft: "auto" }}>
        Switch persona without OTP
      </span>
    </div>
  );
}
