"use client";

import { useState } from "react";
import { Button } from "@/components/ui/primitives";
import { fund } from "@/content/site";

const inputClass =
  "mt-2 w-full rounded-xl border border-stone-200/90 bg-paper px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-gold focus:bg-white/90";

export function ContactForm() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();
    if (!name || !email || !message) return;

    const subject = encodeURIComponent(`New enquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:${fund.supportEmail}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  if (sent) {
    return (
      <div className="rounded-2xl border border-success/30 bg-success/5 p-8 text-sm leading-relaxed text-success shadow-[0_2px_20px_-4px_rgba(19,32,59,0.04)]">
        Thank you — your email client has been opened with your message to{" "}
        <a href={`mailto:${fund.supportEmail}`} className="font-semibold underline">
          {fund.supportEmail}
        </a>
        . Our investor relations team will respond shortly.
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-stone-200/90 bg-paper/80 p-8 shadow-[0_2px_20px_-4px_rgba(19,32,59,0.04)]"
    >
      <div>
        <label htmlFor="contact-name" className="text-sm font-medium text-ink">
          Name
        </label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="contact-email" className="text-sm font-medium text-ink">
          Email
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="contact-message" className="text-sm font-medium text-ink">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          className={inputClass}
        />
      </div>
      <Button type="submit">Send message</Button>
    </form>
  );
}
