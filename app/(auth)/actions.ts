"use server";

import { auth } from "@/utils/auth.server";
import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";

export async function signupAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    throw new Error("Email and password are required");
  }

  try {
    await auth.api.signUpEmail({
      body: {
        email,
        password,
        name: email.split("@")[0], // Use email prefix as default name
        callbackURL: "/dashboard",
      },
    });

    // Since requireEmailVerification is enabled, user needs to verify email
    redirect("/verify-email-sent");
  } catch (error) {
    if (error instanceof APIError) {
      throw new Error(error.message);
    }
    throw error;
  }
}

export async function loginAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const remember = formData.get("remember") === "on";

  if (!email || !password) throw new Error("Email and password are required");

  try {
    await auth.api.signInEmail({
      body: {
        email,
        password,
        rememberMe: remember,
      },
    });

    redirect("/dashboard");
  } catch (error) {
    if (error instanceof APIError) {
      if (error.status === 403) {
        throw new Error("Please verify your email address before logging in. Check your inbox for the verification link.");
      }
      throw new Error(error.message || "Something went wrong. Please try again.");
    }
    throw error;
  }
}

export async function sendVerificationEmailAction(formData: FormData) {
  const email = formData.get("email") as string;

  if (!email) {
    throw new Error("Email is required");
  }

  try {
    await auth.api.sendVerificationEmail({
      body: {
        email,
        callbackURL: "/dashboard",
      },
    });

    return { success: true };
  } catch (error) {
    if (error instanceof APIError) {
      throw new Error(error.message);
    }
    throw error;
  }
}

export async function forgotPasswordAction(formData: FormData) {
  const email = formData.get("email") as string;

  if (!email) {
    throw new Error("Email is required");
  }

  try {
    await auth.api.forgetPassword({
      body: {
        email,
        redirectTo: "/reset-password",
      },
    });

    return { success: true };
  } catch (error) {
    if (error instanceof APIError) {
      // Don't reveal if email exists for security
      return { success: true };
    }
    throw error;
  }
}

export async function resetPasswordAction(formData: FormData) {
  const token = formData.get("token") as string;
  const newPassword = formData.get("newPassword") as string;

  if (!token || !newPassword) {
    throw new Error("Token and new password are required");
  }

  try {
    await auth.api.resetPassword({
      body: {
        token,
        newPassword,
      },
    });

    redirect("/login?reset=success");
  } catch (error) {
    if (error instanceof APIError) {
      throw new Error("Invalid or expired reset link. Please request a new one.");
    }
    throw error;
  }
}

