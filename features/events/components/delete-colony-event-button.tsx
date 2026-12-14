import { deleteColonyEvent } from "../actions";

export function DeleteColonyEventButton({
  colonyId,
  eventId,
}: {
  colonyId: string;
  eventId: string;
}) {
  const deleteEventWithIds = deleteColonyEvent.bind(null, colonyId, eventId);

  return (
    <form action={deleteEventWithIds}>
      <button
        className="text-destructive hover:bg-destructive/10 border-destructive/40 rounded-md border px-3 py-2 text-sm font-medium"
        type="submit"
      >
        Supprimer
      </button>
    </form>
  );
}
