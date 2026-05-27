import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Adresse email invalide.").toLowerCase(),
  password: z.string().min(1, "Le mot de passe est obligatoire."),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .min(2, "Le nom doit contenir au moins 2 caractères.")
      .max(80, "Le nom ne peut pas dépasser 80 caractères."),
    email: z.string().email("Adresse email invalide.").toLowerCase(),
    password: z
      .string()
      .min(8, "Le mot de passe doit contenir au moins 8 caractères."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirmPassword"],
  });
