import sanitizeHtml from "sanitize-html";
import { FONT_SIZES } from "./fonts";
import { listEditorFonts } from "./store";

const fontSizes = new Set<string>(FONT_SIZES.map((size) => size.value));

function cleanSpanStyle(style: string) {
  const familyMatch = style.match(/font-family:\s*([^;]+)/i);
  const sizeMatch = style.match(/font-size:\s*([^;]+)/i);
  const kept: string[] = [];
  const fontNames = new Set(listEditorFonts());
  if (familyMatch) {
    const name = familyMatch[1].replace(/["']/g, "").split(",")[0].trim();
    if (fontNames.has(name)) kept.push(`font-family: ${name}`);
  }
  if (sizeMatch) {
    const size = sizeMatch[1].trim();
    if (fontSizes.has(size)) kept.push(`font-size: ${size}`);
  }
  return kept.join("; ");
}

export function sanitizePostHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags: [
      "p",
      "br",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "span",
      "img",
      "pre",
      "code",
      "ul",
      "ol",
      "li",
      "h2",
      "blockquote",
      "a",
    ],
    allowedAttributes: {
      a: ["href"],
      img: ["src", "alt"],
      span: ["style"],
    },
    allowedStyles: {
      span: {
        "font-family": [/.*/],
        "font-size": [/.*/],
      },
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowProtocolRelative: false,
    transformTags: {
      span: (_tagName, attribs) => {
        const style = cleanSpanStyle(attribs.style || "");
        const next: Record<string, string> = {};
        if (style) next.style = style;
        return { tagName: "span", attribs: next };
      },
      a: (tagName, attribs) => ({
        tagName,
        attribs: {
          href: attribs.href || "",
          rel: "noopener noreferrer",
        },
      }),
    },
    exclusiveFilter: (frame) => {
      if (frame.tag !== "img") return false;
      const src = frame.attribs.src || "";
      return !src.startsWith("/uploads/");
    },
  });
}

export function hasSubstance(html: string) {
  if (/<img\b/i.test(html)) return true;
  const text = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 0;
}
