"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { CreateColonistForm } from "./create-colonist-form";

export function CreateColonistDialog({ colonyId }: { colonyId: string }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Nouveau colon</Button>
      </DialogTrigger>
      <DialogContent className="flex h-[calc(100dvh-3rem)] max-w-[calc(100vw-2rem)] grid-rows-[auto_1fr] flex-col gap-4 p-4 sm:max-w-6xl">
        <DialogHeader className="shrink-0 pr-8">
          <DialogTitle>Créer un colon</DialogTitle>
          <DialogDescription>
            Renseigne l’identité, les compétences, les traits et les notes dans
            une seule fenêtre.
          </DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1">
          <CreateColonistForm colonyId={colonyId} compact />
        </div>
      </DialogContent>
    </Dialog>
  );
}
