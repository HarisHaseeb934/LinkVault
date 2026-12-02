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
