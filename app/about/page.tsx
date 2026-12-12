import type { Metadata } from "next";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="sheet about">
      <h1>About</h1>
    </div>
  );
}
