/** Data hooks for /admin › Blog. */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { BlogPost, PostInput } from "@/data/blog";
import {
  deleteBlogImage,
  deletePost,
  duplicatePost,
  getBlogAdmin,
  savePost,
  setPostStatus,
  uploadBlogImage,
} from "@/lib/blog-api";

export type BlogData = Awaited<ReturnType<typeof getBlogAdmin>>;
export const BLOG_KEY = ["admin-blog"] as const;

export function useBlog() {
  return useQuery({ queryKey: BLOG_KEY, queryFn: () => getBlogAdmin(), refetchInterval: 60_000 });
}

function useBlogMutation<TVars, TResult>(
  mutate: (vars: TVars) => Promise<TResult>,
  apply?: (data: BlogData, vars: TVars) => BlogData,
) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: mutate,
    onMutate: async (vars: TVars) => {
      await client.cancelQueries({ queryKey: BLOG_KEY });
      const previous = client.getQueryData<BlogData>(BLOG_KEY);
      if (previous && apply) client.setQueryData<BlogData>(BLOG_KEY, apply(previous, vars));
      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) client.setQueryData(BLOG_KEY, context.previous);
    },
    onSettled: () => client.invalidateQueries({ queryKey: BLOG_KEY }),
  });
}

export const useSavePost = () =>
  useBlogMutation((post: PostInput & { id?: string }) =>
    savePost({ data: { ...post, ...(post.id ? { id: post.id } : {}) } }),
  );

export const useSetPostStatus = () =>
  useBlogMutation(
    (vars: { id: string; status: BlogPost["status"]; now?: boolean }) =>
      setPostStatus({ data: vars }),
    (data, vars) => ({
      ...data,
      posts: data.posts.map((post) =>
        post.id === vars.id
          ? {
              ...post,
              status: vars.status,
              ...(vars.now ? { publishAt: new Date().toISOString() } : {}),
            }
          : post,
      ),
    }),
  );

export const useDuplicatePost = () =>
  useBlogMutation((id: string) => duplicatePost({ data: { id } }));

export const useDeletePost = () =>
  useBlogMutation(
    (id: string) => deletePost({ data: { id } }),
    (data, id) => ({ ...data, posts: data.posts.filter((post) => post.id !== id) }),
  );

export const useUploadImage = () =>
  useBlogMutation((form: FormData) => uploadBlogImage({ data: form }));

export const useDeleteImage = () =>
  useBlogMutation(
    (id: string) => deleteBlogImage({ data: { id } }),
    (data, id) => ({ ...data, media: data.media.filter((item) => item.id !== id) }),
  );

/**
 * Prepares a photo for the web before upload: any format the browser can
 * read (including iPhone HEIC in Safari) becomes a JPEG no wider than 2400px.
 */
export async function prepareImage(
  file: File,
): Promise<{ file: File; width: number; height: number }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const keepPng = file.type === "image/png" && scale === 1 && file.size < 1_500_000;
  if (
    keepPng ||
    (file.type === "image/jpeg" && scale === 1 && file.size < 2_500_000) ||
    (file.type === "image/webp" && scale === 1)
  ) {
    bitmap.close();
    return { file, width, height };
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Image processing isn’t available in this browser.");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.86),
  );
  if (!blob) throw new Error("That image couldn’t be processed.");
  const name = `${
    file.name
      .replace(/\.[^.]+$/, "")
      .replace(/[^\w-]+/g, "-")
      .slice(0, 60) || "image"
  }.jpg`;
  return { file: new File([blob], name, { type: "image/jpeg" }), width, height };
}
