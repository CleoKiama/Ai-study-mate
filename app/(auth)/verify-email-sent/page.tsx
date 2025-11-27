"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { sendVerificationEmailAction } from "../actions";

export default function VerifyEmailSentPage() {
  const router = useRouter();
  const [resendState, setResendState] = React.useState<{
    loading: boolean;
    success: boolean;
    error?: string;
  }>({
    loading: false,
    success: false,
  });

  const handleResend = async () => {
    setResendState({ loading: true, success: false });
    try {
      const email = sessionStorage.getItem("signup-email");
      if (!email) {
        setResendState({
          loading: false,
          success: false,
          error: "Email not found. Please sign up again.",
        });
        return;
      }

      const formData = new FormData();
      formData.append("email", email);
      await sendVerificationEmailAction(formData);
      setResendState({ loading: false, success: true });
    } catch (error) {
      setResendState({
        loading: false,
        success: false,
        error: error instanceof Error ? error.message : "Failed to resend email",
      });
    }
  };

  React.useEffect(() => {
    // Clear the stored email after 5 minutes for security
    const timeout = setTimeout(() => {
      sessionStorage.removeItem("signup-email");
    }, 5 * 60 * 1000);

    return () => clearTimeout(timeout);
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="mx-auto max-w-md space-y-6 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="h-8 w-8 text-primary"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
            />
          </svg>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold">Check your email</h1>
          <p className="text-muted-foreground">
            We've sent you a verification link. Please check your inbox and click the link to verify your email address.
          </p>
        </div>

        <div className="space-y-4 pt-4">
          {resendState.success && (
            <div className="rounded-md bg-green-50 p-4 text-sm text-green-800 dark:bg-green-900/20 dark:text-green-400">
              Verification email sent! Please check your inbox.
            </div>
          )}

          {resendState.error && (
            <div className="rounded-md bg-destructive/10 p-4 text-sm text-destructive">
              {resendState.error}
            </div>
          )}

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Didn't receive the email?
            </p>
            <Button
              onClick={handleResend}
              variant="outline"
              disabled={resendState.loading || resendState.success}
            >
              {resendState.loading ? "Sending..." : "Resend verification email"}
            </Button>
          </div>

          <Button onClick={() => router.push("/login")} variant="ghost">
            Back to Login
          </Button>
        </div>
      </div>
    </div>
  );
}
