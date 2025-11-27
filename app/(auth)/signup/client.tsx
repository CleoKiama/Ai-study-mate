"use client";

import { AuthForm } from "@/components/auth-form";
import { signupAction } from "../actions";

export function SignupForm() {
  const handleSignup = async (formData: FormData) => {
    const email = formData.get("email") as string;
    if (email) {
      sessionStorage.setItem("signup-email", email);
    }
    await signupAction(formData);
  };

  return (
    <AuthForm
      mode="signup"
      onSubmit={handleSignup}
    />
  );
}
