"use client";

import { useSearchParams } from "next/navigation";
import { login } from "@/app/actions";

export function LoginForm() {
  const error = useSearchParams().get("error");
  const message =
    error === "1" ? "That password is not right." : error === "config" ? "Set BLOG_PASSWORD before signing in." : "";

  return (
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
  );
}
