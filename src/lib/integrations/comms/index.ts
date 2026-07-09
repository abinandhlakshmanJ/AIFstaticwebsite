import type { CommsProvider } from "@/lib/integrations/types";

// Mock comms: logs OTPs/notifications to the server console so dev can read the
// code without a real SMS/email gateway.
const mockComms: CommsProvider = {
  async sendSms(to, message) {
    console.log(`[mock-sms] to=${to} :: ${message}`);
  },
  async sendEmail(to, subject, body) {
    console.log(`[mock-email] to=${to} subject="${subject}" :: ${body}`);
  },
};

// TODO(live): MSG91 (SMS/OTP) + AWS SES (email) adapters.
export function getCommsProvider(): CommsProvider {
  return mockComms;
}
