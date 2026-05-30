import { deleteColonist } from "../actions";

export function DeleteColonistButton({
  colonyId,
  colonistId,
}: {
  colonyId: string;
  colonistId: string;
}) {
  const deleteColonistWithIds = deleteColonist.bind(null, colonyId, colonistId);

  return (
    <form action={deleteColonistWithIds}>
      <button
        className="border-destructive/40 text-destructive hover:bg-destructive/10 rounded-md border px-4 py-2 text-sm font-medium"
        type="submit"
      >
        Supprimer définitivement le colon
      </button>
    </form>
  );
}
