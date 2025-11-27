"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export interface AuthFormProps {
  mode: "login" | "signup";
  onSubmit: (formData: FormData) => Promise<void>;
  onForgotPassword?: (formData: FormData) => Promise<{ success: boolean }>;
  onResendVerification?: (formData: FormData) => Promise<{ success: boolean }>;
}

export function AuthForm({ mode, onSubmit, onForgotPassword, onResendVerification }: AuthFormProps) {
  const [state, formAction, pending] = React.useActionState(
    async (_: { error?: string }, formData: FormData) => {
      try {
        await onSubmit(formData);
        return {};
      } catch (error) {
        return {
          error: error instanceof Error ? error.message : "An error occurred",
        };
      }
    },
    {}
  );

  const [forgotPasswordOpen, setForgotPasswordOpen] = React.useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = React.useState("");
  const [forgotPasswordSent, setForgotPasswordSent] = React.useState(false);
  const [forgotPasswordPending, setForgotPasswordPending] = React.useState(false);

  const [resendVerificationOpen, setResendVerificationOpen] = React.useState(false);
  const [resendVerificationSent, setResendVerificationSent] = React.useState(false);
  const [resendVerificationPending, setResendVerificationPending] = React.useState(false);

  const isLogin = mode === "login";
  const title = isLogin ? "Login" : "Sign Up";
  const buttonText = isLogin ? "Login" : "Create Account";
  const alternateLink = isLogin ? "/signup" : "/login";
  const alternateText = isLogin ? "Don't have an account? Sign up" : "Already have an account? Login";

  const needsVerification = state.error?.includes("verify your email");

  const handleForgotPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!onForgotPassword) return;

    setForgotPasswordPending(true);
    try {
      const formData = new FormData();
      formData.append("email", forgotPasswordEmail);
      await onForgotPassword(formData);
      setForgotPasswordSent(true);
    } catch (error) {
      console.error("Failed to send reset email:", error);
    } finally {
      setForgotPasswordPending(false);
    }
  };

  const handleResendVerification = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!onResendVerification) return;

    setResendVerificationPending(true);
    try {
      const formData = new FormData();
      const emailInput = document.querySelector<HTMLInputElement>('input[name="email"]');
      if (emailInput?.value) {
        formData.append("email", emailInput.value);
        await onResendVerification(formData);
        setResendVerificationSent(true);
      }
    } catch (error) {
      console.error("Failed to resend verification:", error);
    } finally {
      setResendVerificationPending(false);
    }
  };

  return (
    <div className="mx-auto max-w-sm space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-muted-foreground">
          Enter your email and password to {isLogin ? "login" : "create your account"}
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="m@example.com"
            required
            disabled={pending}
          />
        </div>
        
        <div className="space-y-2">
          <label htmlFor="password" className="text-sm font-medium">
            Password
          </label>
          <Input
            id="password"
            name="password"
            type="password"
            required
            disabled={pending}
          />
        </div>

        {isLogin && (
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Checkbox id="remember" name="remember" disabled={pending} />
              <label htmlFor="remember" className="text-sm">
                Remember me
              </label>
            </div>
            {onForgotPassword && (
              <Dialog open={forgotPasswordOpen} onOpenChange={setForgotPasswordOpen}>
                <DialogTrigger asChild>
                  <button
                    type="button"
                    className="text-sm text-primary hover:underline"
                    onClick={() => {
                      setForgotPasswordSent(false);
                      setForgotPasswordEmail("");
                    }}
                  >
                    Forgot password?
                  </button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Reset your password</DialogTitle>
                    <DialogDescription>
                      {forgotPasswordSent
                        ? "If an account exists with this email, you will receive a password reset link shortly."
                        : "Enter your email address and we'll send you a link to reset your password."}
                    </DialogDescription>
                  </DialogHeader>
                  {!forgotPasswordSent ? (
                    <form onSubmit={handleForgotPassword} className="space-y-4">
                      <Input
                        type="email"
                        placeholder="Enter your email"
                        value={forgotPasswordEmail}
                        onChange={(e) => setForgotPasswordEmail(e.target.value)}
                        required
                        disabled={forgotPasswordPending}
                      />
                      <Button type="submit" className="w-full" disabled={forgotPasswordPending}>
                        {forgotPasswordPending ? "Sending..." : "Send reset link"}
                      </Button>
                    </form>
                  ) : (
                    <Button onClick={() => setForgotPasswordOpen(false)} className="w-full">
                      Close
                    </Button>
                  )}
                </DialogContent>
              </Dialog>
            )}
          </div>
        )}

        {state.error && (
          <div className="space-y-2">
            <div className="text-sm text-destructive" role="alert" aria-live="polite">
              {state.error}
            </div>
            {needsVerification && onResendVerification && (
              <Dialog open={resendVerificationOpen} onOpenChange={setResendVerificationOpen}>
                <DialogTrigger asChild>
                  <button
                    type="button"
                    className="text-sm text-primary hover:underline"
                    onClick={() => setResendVerificationSent(false)}
                  >
                    Resend verification email
                  </button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Resend verification email</DialogTitle>
                    <DialogDescription>
                      {resendVerificationSent
                        ? "Verification email sent! Please check your inbox."
                        : "We'll send a new verification link to your email address."}
                    </DialogDescription>
                  </DialogHeader>
                  {!resendVerificationSent ? (
                    <form onSubmit={handleResendVerification} className="space-y-4">
                      <Button type="submit" className="w-full" disabled={resendVerificationPending}>
                        {resendVerificationPending ? "Sending..." : "Resend verification email"}
                      </Button>
                    </form>
                  ) : (
                    <Button onClick={() => setResendVerificationOpen(false)} className="w-full">
                      Close
                    </Button>
                  )}
                </DialogContent>
              </Dialog>
            )}
          </div>
        )}

        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? (isLogin ? "Logging in..." : "Creating account...") : buttonText}
        </Button>
      </form>

      <div className="text-center">
        <Link href={alternateLink} className="text-sm text-primary hover:underline">
          {alternateText}
        </Link>
      </div>
    </div>
  );
}