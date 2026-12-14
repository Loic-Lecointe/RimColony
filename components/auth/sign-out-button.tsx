import { signOut } from "@/auth";

export function SignOutButton() {
  return (
    <form
      action={async () => {
        "use server";

        await signOut({
          redirectTo: "/",
        });
      }}
    >
      <button
        className="bg-background text-muted-foreground hover:bg-accent hover:text-foreground rounded-xl border px-3 py-2 text-sm font-semibold transition"
        type="submit"
      >
        Déconnexion
      </button>
    </form>
  );
}
