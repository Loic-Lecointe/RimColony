"use client";

import Link from "next/link";
import { useActionState } from "react";

import { registerUser } from "../actions";

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(registerUser, {});

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="name">
          Nom d’affichage
        </label>
        <input
          autoComplete="name"
          className="bg-background w-full rounded-md border px-3 py-2 text-sm"
          id="name"
          name="name"
          placeholder="Commandant"
          required
          type="text"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="email">
          Email
        </label>
        <input
          autoComplete="email"
          className="bg-background w-full rounded-md border px-3 py-2 text-sm"
          id="email"
          name="email"
          placeholder="toi@example.com"
          required
          type="email"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="password">
          Mot de passe
        </label>
        <input
          autoComplete="new-password"
          className="bg-background w-full rounded-md border px-3 py-2 text-sm"
          id="password"
          name="password"
          required
          type="password"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="confirmPassword">
          Confirmer le mot de passe
        </label>
        <input
          autoComplete="new-password"
          className="bg-background w-full rounded-md border px-3 py-2 text-sm"
          id="confirmPassword"
          name="confirmPassword"
          required
          type="password"
        />
      </div>

      {state.error ? (
        <p className="border-destructive/40 bg-destructive/10 text-destructive rounded-md border px-3 py-2 text-sm">
          {state.error}
        </p>
      ) : null}

      <button
        className="bg-primary text-primary-foreground w-full rounded-md px-4 py-2 text-sm font-medium disabled:opacity-60"
        disabled={isPending}
        type="submit"
      >
        {isPending ? "Création..." : "Créer mon compte"}
      </button>

      <p className="text-muted-foreground text-center text-sm">
        Déjà un compte ?{" "}
        <Link className="underline underline-offset-4" href="/login">
          Se connecter
        </Link>
      </p>
    </form>
  );
}
