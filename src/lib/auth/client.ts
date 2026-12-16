"use client";

import { createAuthClient } from "@neon/auth/next";

export const authClient = createAuthClient();

// Neon Auth exposes email-OTP methods at runtime; the SDK's public TS
// wrapper currently omits their types, so keep the cast inside this adapter.
type EmailOtpResult = { data: unknown; error: { message?: string } | null };
type AuthClientWithEmailOtp = typeof authClient & {
  emailOtp: {
    verifyEmail: (input: { email: string; otp: string }) => Promise<EmailOtpResult>;
    sendVerificationOtp: (input: { email: string; type: "email-verification" | "sign-in" | "forget-password" }) => Promise<EmailOtpResult>;
  };
};
const runtimeClient = authClient as unknown as AuthClientWithEmailOtp;

export const emailOtp = {
  verifyEmail: (email: string, otp: string) =>
    runtimeClient.emailOtp.verifyEmail({ email, otp }),
  sendVerificationOtp: (email: string, type: "email-verification" | "sign-in" | "forget-password" = "email-verification") =>
    runtimeClient.emailOtp.sendVerificationOtp({ email, type }),
};
