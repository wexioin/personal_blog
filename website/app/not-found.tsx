import Link from "next/link";

export default function NotFound() {
  return (
    <div className="sheet about">
      <h1>This page is not here.</h1>
      <p>
        <Link href="/">Back home</Link>
      </p>
    </div>
  );
}
