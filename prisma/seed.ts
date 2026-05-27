import { hash } from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const demoPasswordHash = await hash("DemoPassword123!", 12);

  const demoUser = await prisma.user.upsert({
    where: {
      email: "demo@rimcolony.local",
    },
    update: {
      name: "Commandant Démo",
      passwordHash: demoPasswordHash,
    },
    create: {
      email: "demo@rimcolony.local",
      name: "Commandant Démo",
      passwordHash: demoPasswordHash,
    },
  });

  const demoColony = await prisma.colony.upsert({
    where: {
      userId_slug: {
        userId: demoUser.id,
        slug: "bastion-cendre",
      },
    },
    update: {
      name: "Bastion Cendre",
      biome: "Désert extrême",
      storyteller: "Cassandra Classic",
      difficulty: "Strive to Survive",
      currentDay: 12,
      currentYear: 5503,
      status: "ongoing",
      mainGoal: "Survivre deux ans et construire une base autonome.",
      description:
        "Colonie de démonstration utilisée pour tester RimColony Manager.",
    },
    create: {
      userId: demoUser.id,
      name: "Bastion Cendre",
      slug: "bastion-cendre",
      biome: "Désert extrême",
      storyteller: "Cassandra Classic",
      difficulty: "Strive to Survive",
      currentDay: 12,
      currentYear: 5503,
      status: "ongoing",
      mainGoal: "Survivre deux ans et construire une base autonome.",
      description:
        "Colonie de démonstration utilisée pour tester RimColony Manager.",
    },
  });

  console.log("Seed terminé avec succès.");
  console.log(`Utilisateur : ${demoUser.email}`);
  console.log("Mot de passe démo : DemoPassword123!");
  console.log(`Colonie : ${demoColony.name}`);
}

main()
  .catch((error) => {
    console.error("Erreur pendant le seed :", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
