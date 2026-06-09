const { PrismaClient } = require('@prisma/client'); const prisma = new PrismaClient(); prisma.ticket.findMany().then(t => console.log(t)).finally(() => prisma.$disconnect());
