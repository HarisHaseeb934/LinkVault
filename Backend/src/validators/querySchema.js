import { z } from "zod";

export const querySchema = z.object({
  page: z.coerce
    .number()
    .transform((val) => (!val || val <= 0 ? undefined : Math.floor(val)))
    .default(1),
  q: z
    .string()
    .trim()
    .transform((val) => (!val ? undefined : val))
    .optional(),
  view: z.preprocess(
    (val) => (!val ? undefined : val),
    z.enum(["all", "favorites", "untagged"]).default("all"),
  ),
  sort: z.preprocess(
    (val) => (!val ? undefined : val),
    z.enum(["asc", "desc", "title"]).default("asc"),
  ),
  tag: z.string().trim().transform((val) => !val ? undefined : val).optional(),
});
