type ColonyPageProps = {
  params: Promise<{
    colonyId: string;
  }>;
};

export default async function ColonyPage({ params }: ColonyPageProps) {
  const { colonyId } = await params;

  return (
    <div className="space-y-4">
      <p className="text-muted-foreground text-sm font-medium">Colonie</p>
      <h1 className="text-3xl font-semibold tracking-tight">
        Détail de la colonie
      </h1>
      <p className="text-muted-foreground">
        Page temporaire pour la colonie : {colonyId}
      </p>
    </div>
  );
}
