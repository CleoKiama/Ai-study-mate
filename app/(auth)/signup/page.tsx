import { SignupForm } from "./client";
import { redirectIfAuthenticated } from "@/utils/session.server";

export default async function SignUpPage() {
  await redirectIfAuthenticated();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <SignupForm />
    </div>
  );
}