export const EDITOR_FONTS = [
  "Mukta",
  "Cantarell",
  "Martel Sans",
  "Amiko",
  "Inria Sans",
  "Comic Neue",
  "Pangolin",
  "Indie Flower",
  "Patrick Hand",
  "Playpen Sans",
] as const;

export function googleFontHref(name: string) {
  const family = encodeURIComponent(name.trim()).replace(/%20/g, "+");
  if (name === "Mukta") return `https://fonts.googleapis.com/css2?family=${family}:wght@400;600;700&display=swap`;
  if (name === "Comic Neue" || name === "Martel Sans") {
    return `https://fonts.googleapis.com/css2?family=${family}:wght@400;700&display=swap`;
  }
  return `https://fonts.googleapis.com/css2?family=${family}&display=swap`;
}

export const FONT_SIZES = [
  { label: "Small", value: "0.92rem" },
  { label: "Normal", value: "1.05rem" },
  { label: "Large", value: "1.28rem" },
] as const;

export const DEFAULT_CATEGORIES = ["CS", "Math", "Hobbies", "Thoughts"];
