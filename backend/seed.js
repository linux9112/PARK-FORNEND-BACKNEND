const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.systemSetting.upsert({
    where: { id: "1" },
    update: {},
    create: { id: "1", maxBookingDays: 30 }
  });

  const types = [
    { name: "Standard Pass", price: 800, description: "Base entry for Water Park" },
    { name: "VIP Experience", price: 1500, description: "Fast track queues and locker included" },
    { name: "Event Booking", price: 5000, description: "Special event and concert access" }
  ];

  for (const t of types) {
    await prisma.ticketType.upsert({
      where: { name: t.name },
      update: {},
      create: t
    });
  }

  console.log("Seeded default settings and ticket types.");
}

main().catch(console.error).finally(() => prisma.$disconnect());
