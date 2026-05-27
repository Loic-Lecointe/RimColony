import { CreateColonyForm } from "@/features/colonies/components/create-colony-form";

export default function NewColonyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="space-y-2">
        <p className="text-muted-foreground text-sm font-medium">Colonies</p>
        <h1 className="text-3xl font-semibold tracking-tight">
          Nouvelle colonie
        </h1>
        <p className="text-muted-foreground">
          Crée le conteneur principal de ta run. Tu pourras ensuite ajouter les
          colons, priorités, ressources, recherches et événements.
        </p>
      </div>

      <section className="bg-card rounded-2xl border p-6 shadow-sm">
        <CreateColonyForm />
      </section>
    </div>
  );
}
