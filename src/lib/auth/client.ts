"use client";

import { createAuthClient } from "@neon/auth/next";

export const authClient = createAuthClient();

// Neon Auth exposes email-OTP methods at runtime; the SDK's public TS
// wrapper currently omits their types, so keep the cast inside this adapter.
const runtimeClient = authClient as any;

export const emailOtp = {
  verifyEmail: (email: string, otp: string) =>
    runtimeClient.emailOtp.verifyEmail({ email, otp }) as Promise<{ data: unknown; error: { message?: string } | null }>,
  sendVerificationOtp: (email: string, type: "email-verification" | "sign-in" | "forget-password" = "email-verification") =>
    runtimeClient.emailOtp.sendVerificationOtp({ email, type }) as Promise<{ data: unknown; error: { message?: string } | null }>,
};
