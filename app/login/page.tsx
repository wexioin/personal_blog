import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { login } from "@/app/actions";
import { isAuthor } from "@/lib/auth";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await isAuthor()) redirect("/");
  const params = await searchParams;
  const message =
    params.error === "1"
      ? "That password is not right."
      : params.error === "config"
        ? "Set BLOG_PASSWORD before signing in."
        : "";

  return (
    <div className="login-wrap">
      <form className="login-card" action={login}>
        <h1>Welcome back</h1>
        <p className="login-note">Only for writing and editing.</p>
        <input
          type="password"
          name="password"
          placeholder="Password"
          aria-label="Password"
          autoComplete="current-password"
          required
        />
        {message ? <p className="form-error">{message}</p> : null}
        <button className="btn" type="submit">
          Log in
        </button>
      </form>
    </div>
  );
}
