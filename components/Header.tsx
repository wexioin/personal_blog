"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/actions";

export function Header({ loggedIn }: { loggedIn: boolean }) {
  const path = usePathname();
  const home = path === "/";
  const about = path.startsWith("/about");
  const write = path.startsWith("/write");

  return (
    <header className="site-header">
      <div className="banner">
        <Link href="/" className="ribbon">
          a small notebook
        </Link>
      </div>
      <nav className="nav">
        <div className="nav-center">
          <Link href="/" className={home ? "active" : ""} aria-current={home ? "page" : undefined}>
            Home
          </Link>
          <Link href="/about" className={about ? "active" : ""} aria-current={about ? "page" : undefined}>
            About
          </Link>
          {loggedIn && (
            <Link href="/write" className={write ? "active" : ""} aria-current={write ? "page" : undefined}>
              Write
            </Link>
          )}
        </div>
        {path !== "/login" && (
          <div className="nav-end">
            {loggedIn ? (
              <form action={logout}>
                <button type="submit">reader mode</button>
              </form>
            ) : (
              <Link href="/login">for kelly</Link>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}
