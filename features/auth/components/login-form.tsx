"use client";

import Link from "next/link";
import { useActionState } from "react";

import { loginUser } from "../actions";

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginUser, {});

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="email">
          Email
        </label>
        <input
          autoComplete="email"
          className="bg-background w-full rounded-md border px-3 py-2 text-sm"
          id="email"
          name="email"
          placeholder="demo@rimcolony.local"
          required
          type="email"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="password">
          Mot de passe
        </label>
        <input
          autoComplete="current-password"
          className="bg-background w-full rounded-md border px-3 py-2 text-sm"
          id="password"
          name="password"
          placeholder="••••••••"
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
        {isPending ? "Connexion..." : "Se connecter"}
      </button>

      <p className="text-muted-foreground text-center text-sm">
        Pas encore de compte ?{" "}
        <Link className="underline underline-offset-4" href="/register">
          Créer un compte
        </Link>
      </p>
    </form>
  );
}
