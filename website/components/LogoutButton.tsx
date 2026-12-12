"use client";

import { logout } from "@/app/actions";

export function LogoutButton() {
  return (
    <form action={logout}>
      <button type="submit">reader mode</button>
    </form>
  );
}
