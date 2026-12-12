"use client";

import { deletePost } from "@/app/actions";

export function DeletePostButton({ id }: { id: string }) {
  return (
    <form
      action={deletePost}
      onSubmit={(event) => {
        if (!confirm("Delete this writing?")) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="text-button">
        Delete
      </button>
    </form>
  );
}
