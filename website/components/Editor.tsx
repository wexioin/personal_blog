"use client";

import { useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import TextStyle from "@tiptap/extension-text-style";
import FontFamily from "@tiptap/extension-font-family";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { addFont, savePost } from "@/app/actions";
import { FONT_SIZES, googleFontHref } from "@/lib/fonts";
import type { Post } from "@/lib/types";
import { DeletePostButton } from "./DeletePostButton";
import { FontSize } from "./fontSize";

const sizes: string[] = FONT_SIZES.map((size) => size.value);

function currentFont(editor: ReturnType<typeof useEditor>, choices: string[]) {
  const raw = String(editor?.getAttributes("textStyle").fontFamily || "");
  const name = raw.replace(/["']/g, "").split(",")[0].trim();
  return choices.includes(name) ? name : "Mukta";
}

function currentSize(editor: ReturnType<typeof useEditor>) {
  const size = String(editor?.getAttributes("textStyle").fontSize || "");
  return sizes.includes(size) ? size : "1.05rem";
}

export function Editor({
  categories,
  fonts,
  post,
}: {
  categories: string[];
  fonts: string[];
  post?: Post;
}) {
  const [title, setTitle] = useState(post?.title || "");
  const [titleFont, setTitleFont] = useState(
    post?.titleFont && fonts.includes(post.titleFont) ? post.titleFont : "Pangolin",
  );
  const [category, setCategory] = useState(post?.category || "");
  const [newCategory, setNewCategory] = useState("");
  const [isPrivate, setIsPrivate] = useState(post?.isPrivate || false);
  const [pinned, setPinned] = useState(post?.pinned || false);
  const [fontChoices, setFontChoices] = useState(fonts);
  const [fontToAdd, setFontToAdd] = useState("");
  const [addingFont, setAddingFont] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [, setTick] = useState(0);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2] },
        strike: false,
        horizontalRule: false,
      }),
      Underline,
      TextStyle,
      FontFamily,
      FontSize,
      Image.configure({ inline: false, allowBase64: false }),
      Placeholder.configure({ placeholder: "Start writing…" }),
    ],
    content: post?.content || "",
    editorProps: {
      attributes: { class: "prose" },
    },
    onSelectionUpdate: () => setTick((value) => value + 1),
    onTransaction: () => setTick((value) => value + 1),
  });

  async function addPhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !editor) return;
    setError("");
    setUploading(true);
    try {
      const body = new FormData();
      body.set("file", file);
      const response = await fetch("/api/upload", { method: "POST", body });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        setError(data.error || "The photo did not upload.");
        return;
      }
      editor.chain().focus().setImage({ src: data.url, alt: "" }).run();
    } catch {
      setError("The photo did not upload.");
    } finally {
      setUploading(false);
    }
  }

  async function save(draft: boolean) {
    if (!editor || saving) return;
    setSaving(true);
    setError("");
    try {
      const result = await savePost({
        id: post?.id,
        title,
        titleFont,
        content: editor.getHTML(),
        category,
        newCategory,
        isPrivate,
        pinned,
        draft,
      });
      if (result?.error) {
        setError(result.error);
        setSaving(false);
      }
    } catch (caught) {
      setSaving(false);
      throw caught;
    }
  }

  async function saveAddedFont() {
    const name = fontToAdd.trim();
    if (!name || addingFont) return;
    setAddingFont(true);
    setError("");
    try {
      const result = await addFont(name);
      if ("error" in result) {
        setError(result.error);
        return;
      }
      setFontChoices(result.fonts);
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = googleFontHref(name);
      document.head.appendChild(link);
      setFontToAdd("");
      editor?.chain().focus().setFontFamily(name).run();
    } finally {
      setAddingFont(false);
    }
  }

  const keepSelection = (event: React.MouseEvent) => event.preventDefault();

  return (
    <div className="writer">
      <h1>{post ? "Edit writing" : "New writing"}</h1>
      <div className="title-row">
        <input
          className="title-input"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Title"
          aria-label="Title"
          maxLength={180}
          style={{ fontFamily: titleFont }}
        />
        <select
          aria-label="Title font"
          className="font-select"
          value={fontChoices.includes(titleFont) ? titleFont : "Pangolin"}
          onChange={(event) => setTitleFont(event.target.value)}
        >
          {fontChoices.map((font) => (
            <option key={font} value={font} style={{ fontFamily: font }}>
              {font}
            </option>
          ))}
        </select>
      </div>
      <div className="toolbar">
        <select
          aria-label="Font"
          className="font-select"
          value={currentFont(editor, fontChoices)}
          onChange={(event) => editor?.chain().focus().setFontFamily(event.target.value).run()}
          disabled={!editor}
        >
          {fontChoices.map((font) => (
            <option key={font} value={font} style={{ fontFamily: font }}>
              {font}
            </option>
          ))}
        </select>
        <input
          className="font-add"
          value={fontToAdd}
          onChange={(event) => setFontToAdd(event.target.value)}
          placeholder="Add a Google font"
          aria-label="Add a Google font"
          maxLength={40}
        />
        <button type="button" className="tool" onClick={saveAddedFont} disabled={addingFont}>
          {addingFont ? "Adding…" : "Add"}
        </button>
        <select
          aria-label="Font size"
          value={currentSize(editor)}
          onChange={(event) => {
            const size = event.target.value;
            if (size === "1.05rem") editor?.chain().focus().unsetFontSize().run();
            else editor?.chain().focus().setFontSize(size).run();
          }}
          disabled={!editor}
        >
          {FONT_SIZES.map((size) => (
            <option key={size.label} value={size.value}>
              {size.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          className={editor?.isActive("bold") ? "tool on" : "tool"}
          style={{ fontWeight: 700 }}
          onMouseDown={keepSelection}
          onClick={() => editor?.chain().focus().toggleBold().run()}
          aria-label="Bold"
        >
          B
        </button>
        <button
          type="button"
          className={editor?.isActive("italic") ? "tool on" : "tool"}
          style={{ fontStyle: "italic" }}
          onMouseDown={keepSelection}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
          aria-label="Italic"
        >
          I
        </button>
        <button
          type="button"
          className={editor?.isActive("underline") ? "tool on" : "tool"}
          style={{ textDecoration: "underline" }}
          onMouseDown={keepSelection}
          onClick={() => editor?.chain().focus().toggleUnderline().run()}
          aria-label="Underline"
        >
          U
        </button>
        <button
          type="button"
          className={editor?.isActive("codeBlock") ? "tool on" : "tool"}
          onMouseDown={keepSelection}
          onClick={() => editor?.chain().focus().toggleCodeBlock().run()}
        >
          Code
        </button>
        <label className="tool photo-tool">
          {uploading ? "Adding…" : "Add photo"}
          <input type="file" accept="image/jpeg,image/png,image/gif,image/webp" onChange={addPhoto} />
        </label>
      </div>
      <div className="options">
        <select aria-label="Category" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">Category</option>
          {categories.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <input
          value={newCategory}
          onChange={(event) => setNewCategory(event.target.value)}
          placeholder="Or a new category"
          aria-label="New category"
          maxLength={40}
        />
        <label className="check">
          <input type="checkbox" checked={isPrivate} onChange={(event) => setIsPrivate(event.target.checked)} />
          Private, only I can read
        </label>
        <label className="check">
          <input type="checkbox" checked={pinned} onChange={(event) => setPinned(event.target.checked)} />
          Pin to the top of the homepage
        </label>
      </div>
      <div className="editor-surface">
        <EditorContent editor={editor} />
      </div>
      {error ? <p className="form-error">{error}</p> : null}
      <div className="editor-actions">
        {post ? <DeletePostButton id={post.id} /> : <span />}
        <div className="editor-actions-right">
          <button type="button" className="btn ghost" onClick={() => save(true)} disabled={saving || !editor}>
            Save draft
          </button>
          <button type="button" className="btn" onClick={() => save(false)} disabled={saving || !editor}>
            Publish
          </button>
        </div>
      </div>
    </div>
  );
}
