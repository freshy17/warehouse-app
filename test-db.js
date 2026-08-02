const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany();
  console.log('เชื่อมต่อสำเร็จ! จำนวน user:', users.length);
}

main()
  .catch((e) => console.error('เกิด error:', e))
  .finally(() => prisma.$disconnect());