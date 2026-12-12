import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { googleFontHref } from "@/lib/fonts";
import { isAuthor } from "@/lib/auth";
import { listEditorFonts } from "@/lib/store";
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "a small notebook",
    template: "%s · a small notebook",
  },
  description: "Notes on computer science, math, hobbies, and thoughts.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const loggedIn = await isAuthor();
  const fontHrefs = listEditorFonts().map((name) => googleFontHref(name));
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {fontHrefs.map((href) => (
          <link key={href} href={href} rel="stylesheet" />
        ))}
      </head>
      <body>
        <Header loggedIn={loggedIn} />
        {children}
      </body>
    </html>
  );
}
