"use server";

import { hash } from "bcryptjs";
import { AuthError } from "next-auth";

import { signIn } from "@/auth";
import { db } from "@/lib/db";
import {
  getDatabaseActionError,
  isDatabaseConnectionError,
} from "@/lib/database-errors";

import { loginSchema, registerSchema } from "./schemas";

export type AuthFormState = {
  error?: string;
};

function isInvalidCredentialsError(error: unknown) {
  return error instanceof AuthError && error.type === "CredentialsSignin";
}

export async function loginUser(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsedFields = loginSchema.safeParse(Object.fromEntries(formData));

  if (!parsedFields.success) {
    return {
      error: "Merci de vérifier les informations saisies.",
    };
  }

  try {
    await signIn("credentials", {
      email: parsedFields.data.email,
      password: parsedFields.data.password,
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (isDatabaseConnectionError(error)) {
      return getDatabaseActionError();
    }

    if (isInvalidCredentialsError(error) || error instanceof AuthError) {
      return {
        error: "Email ou mot de passe incorrect.",
      };
    }

    throw error;
  }

  return {};
}

export async function registerUser(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsedFields = registerSchema.safeParse(Object.fromEntries(formData));

  if (!parsedFields.success) {
    return {
      error: "Merci de vérifier les informations saisies.",
    };
  }

  try {
    const existingUser = await db.user.findUnique({
      where: {
        email: parsedFields.data.email,
      },
      select: {
        id: true,
      },
    });

    if (existingUser) {
      return {
        error: "Un compte existe déjà avec cette adresse email.",
      };
    }

    const passwordHash = await hash(parsedFields.data.password, 12);

    await db.user.create({
      data: {
        name: parsedFields.data.name,
        email: parsedFields.data.email,
        passwordHash,
      },
    });
  } catch (error) {
    if (isDatabaseConnectionError(error)) {
      return getDatabaseActionError();
    }

    throw error;
  }

  try {
    await signIn("credentials", {
      email: parsedFields.data.email,
      password: parsedFields.data.password,
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (isDatabaseConnectionError(error)) {
      return getDatabaseActionError();
    }

    if (error instanceof AuthError) {
      return {
        error: "Le compte a été créé, mais la connexion automatique a échoué.",
      };
    }

    throw error;
  }

  return {};
}
