export async function login(_formData: FormData) {}

export async function logout() {}

export async function addFont(_name: string): Promise<{ error: string } | { fonts: string[] }> {
  return { fonts: [] };
}

export async function savePost(_input: {
  id?: string;
  title: string;
  titleFont?: string;
  content: string;
  category: string;
  newCategory?: string;
  isPrivate: boolean;
  pinned: boolean;
  draft: boolean;
}): Promise<{ error: string } | void> {}

export async function deletePost(_formData: FormData) {}

export async function addComment(_formData: FormData) {}

export async function deleteComment(_formData: FormData) {}
