import { z } from "zod";
import { passwordSchema } from "./authSchema.js";

export const changePassSchema = z
  .object({
    currentPassword: passwordSchema,
    confirmPassword: passwordSchema,
    confirmNewPassword: passwordSchema,
  })
  .refine(
    (changePassSchema) =>
      changePassSchema.confirmPassword === changePassSchema.confirmNewPassword,
    {
      message: "Confirm password and new confirm password must match.",
      path: ["confirmNewPassword"],
    },
  );

export const updateProfile = z.object({
  fullName: z
    .string()
    .trim()
    .transform((val) => (val ? val : undefined))
    // .min(3, { message: "Name must be at least 3 characters long." })
    .optional(),
  email: z.preprocess(
    (val) => (val ? val : undefined),
    z
      .string()
      .trim()
      // .transform((val) => (val ? val : undefined))
      .email()
      // .min(8, { message: "Email must be at least 3 characters long." })
      .optional(),
  ),
});
