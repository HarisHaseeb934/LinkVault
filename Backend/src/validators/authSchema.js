import { z } from "zod";

const nameSchema = z
  .string()
  .trim()
  .min(3, { message: "Name must be at least 3 characters long." });
const emailSchema = z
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
