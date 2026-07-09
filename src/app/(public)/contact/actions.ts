"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getCommsProvider } from "@/lib/integrations/comms";
import { fund } from "@/content/site";

const schema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  message: z.string().min(1),
});

export async function submitContact(formData: FormData) {
  const parsed = schema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    redirect("/contact?error=1");
  }

  const { name, email, message } = parsed.data;
  const comms = getCommsProvider();
  await comms.sendEmail(
    fund.email,
    `New enquiry from ${name}`,
    `From: ${name} <${email}>\n\n${message}`,
  );

  redirect("/contact?sent=1");
}
