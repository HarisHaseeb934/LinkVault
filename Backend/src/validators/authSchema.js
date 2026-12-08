import { z } from "zod";

const nameSchema = z
  .string()
  .trim()
  .min(3, { message: "Name must be at least 3 characters long." });
export const emailSchema = z
  .string()
  .trim()
  .email({ message: "Enter Valid Email" })
  .min(8, { message: "Email must be at least 3 characters long." });
export const passwordSchema = z
  .string()
  .trim()
  .min(8, "Password must be at least 8 character long.");
const confirmPasswordSchema = z
  .string()
  .trim()
  .min(8, "Password must be at least 8 character long.");

export const signUpSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: confirmPasswordSchema,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Password and Confirm Password must same",
    path: ["confirmPassword"],
  });

export const signInSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export const tokenSchema = z.coerce.number().int().gte(100000).lte(999999);

export const otpVerificationSchema = z.object({
  token: tokenSchema,
  email: emailSchema,
  source: z.enum(["otp", "link"]),
});

export const changePasswordSchema = z
  .object({
    token: tokenSchema,
    newPassword: passwordSchema,
    confirmPassword: confirmPasswordSchema,
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Confirm password and new confirm password must match.",
    path: ["confirmPassword"],
  });
