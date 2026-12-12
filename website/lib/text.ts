export function excerpt(html: string) {
  const text = html
    .replace(/<pre[\s\S]*?<\/pre>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= 140) return text;
  return `${text.slice(0, 140).trimEnd()}…`;
}

export function firstImage(html: string) {
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (!match) return null;
  return match[1].startsWith("/uploads/") ? match[1] : null;
}

export function publicSrc(src: string) {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  return src.startsWith("/") ? `${base}${src}` : src;
}

export function withPublicSrc(html: string) {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  if (!base) return html;
  return html.replace(/src=(["'])\/uploads\//g, `src=$1${base}/uploads/`);
}

export function formatCardDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function formatLongDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}
