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
        className="hover:bg-accent rounded-md border px-3 py-2 text-sm font-medium"
        type="submit"
      >
        Déconnexion
      </button>
    </form>
  );
}
