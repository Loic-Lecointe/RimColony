import {
  AppPanel,
  AppPanelBody,
  AppScreen,
  AppScreenBody,
  AppScreenHeader,
} from "@/components/layout/app-screen";
import { CreateColonyForm } from "@/features/colonies/components/create-colony-form";

export default function NewColonyPage() {
  return (
    <AppScreen>
      <AppScreenHeader>
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">Colonies</p>
          <h1 className="text-2xl font-semibold tracking-tight">
            Nouvelle colonie
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Crée le conteneur principal de ta run. Tu pourras ensuite ajouter les
            colons, priorités, ressources, recherches et événements.
          </p>
        </div>
      </AppScreenHeader>
      <AppScreenBody>
        <AppPanel className="flex h-full flex-col">
          <AppPanelBody>
            <div className="mx-auto max-w-3xl">
              <CreateColonyForm />
            </div>
          </AppPanelBody>
        </AppPanel>
      </AppScreenBody>
    </AppScreen>
  );
}
