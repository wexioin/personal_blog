import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { isAuthor } from "@/lib/auth";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage() {
  if (process.env.GITHUB_PAGES === "1") {
    return (
      <div className="login-wrap">
        <div className="login-card">
          <h1>This copy is for reading.</h1>
          <p className="login-note">Writing and sign-in stay on your computer.</p>
        </div>
      </div>
    );
  }

  if (await isAuthor()) redirect("/");

  const { LoginForm } = await import("@/components/LoginForm");
  return (
    <div className="login-wrap">
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
