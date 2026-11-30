import { z } from "zod";

const urlSchema = z
  .string({ error: "URL is required" })
  .trim()
  .url({ error: "Please enter valid URL" });
const titleSchema = z
  .string({ error: "Title is required" })
  .trim()
  .min(1, { error: "Title is required" });
const noteSchema = z.string().trim().optional();
const tagsSchema = z
  .array(
    z
      .string({ error: "Please enter valid Tag" })
      .trim()
      .min(1, { error: "Please enter valid Tag" }),
  )
  .default([]);
const isFavoriteSchema = z.boolean().default(false);

export const linkSchema = z.object({
  url: urlSchema,
  title: titleSchema,
  note: noteSchema,
  tags: tagsSchema,
  isFavorite: isFavoriteSchema,
});
