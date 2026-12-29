import { z } from "zod";

const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;

const passwordRule = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password is too long")
  .regex(/[A-Z]/, "Include at least 1 uppercase letter")
  .regex(/[a-z]/, "Include at least 1 lowercase letter")
  .regex(/[0-9]/, "Include at least 1 number")
  .regex(/[^a-zA-Z0-9]/, "Include at least 1 special character");

export const signUpSchema = z
  .object({
    player_name: z
      .string()
      .trim()
      .min(2, "Player name must be at least 2 characters")
      .max(50, "Player name is too long")
      .regex(/^[a-zA-Z0-9 ._-]+$/, "Use only letters, numbers, spaces, . _ -"),
    efootball_user_id: z
      .string()
      .trim()
      .min(4, "Enter a valid eFootball User ID")
      .max(30, "eFootball User ID is too long")
      .regex(/^[a-zA-Z0-9-]+$/, "Use only letters, numbers, or hyphens"),
    device_name: z
      .string()
      .trim()
      .min(2, "Enter your device name")
      .max(60, "Device name is too long"),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .regex(gmailRegex, "Please enter a valid @gmail.com address"),
    password: passwordRule,
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .regex(gmailRegex, "Please enter a valid @gmail.com address"),
  password: z.string().min(1, "Password is required").max(72),
});

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .regex(gmailRegex, "Please enter a valid @gmail.com address"),
});

export const resetPasswordSchema = z
  .object({
    password: passwordRule,
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });
