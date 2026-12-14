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
        <Button className="h-10 rounded-xl px-4 text-sm font-semibold">
          Nouveau colon
        </Button>
      </DialogTrigger>
      <DialogContent className="flex h-[calc(100dvh-2rem)] max-w-[calc(100vw-1rem)] grid-rows-[auto_1fr] flex-col gap-4 rounded-3xl p-4 sm:max-w-6xl lg:h-[min(820px,calc(100dvh-3rem))]">
        <DialogHeader className="bg-muted/35 shrink-0 rounded-2xl p-4 pr-12">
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
