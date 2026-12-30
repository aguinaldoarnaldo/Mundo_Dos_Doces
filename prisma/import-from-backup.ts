import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const backupPath = path.join(process.cwd(), 'prisma', 'sqlite-backup.json');
  if (!fs.existsSync(backupPath)) {
    throw new Error('Ficheiro prisma/sqlite-backup.json não encontrado.');
  }

  const backup = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
  console.log('📦 A importar dados do backup para PostgreSQL...');

  for (const c of backup.categories || []) {
    await prisma.category.upsert({
      where: { id: c.id },
      update: c,
      create: c,
    });
  }

  for (const z of backup.deliveryZones || []) {
    await prisma.deliveryZone.upsert({
      where: { id: z.id },
      update: z,
      create: z,
    });
  }

  for (const p of backup.products || []) {
    const data = {
      ...p,
      createdAt: new Date(p.createdAt),
      updatedAt: new Date(p.updatedAt),
    };
    await prisma.product.upsert({
      where: { id: p.id },
      update: data,
      create: data,
    });
  }

  for (const g of backup.customizationGroups || []) {
    await prisma.customizationGroup.upsert({
      where: { id: g.id },
      update: g,
      create: g,
    });
  }

  for (const o of backup.customizationOptions || []) {
    await prisma.customizationOption.upsert({
      where: { id: o.id },
      update: o,
      create: o,
    });
  }

  for (const r of backup.reviews || []) {
    const data = { ...r, createdAt: new Date(r.createdAt) };
    await prisma.review.upsert({
      where: { id: r.id },
      update: data,
      create: data,
    });
  }

  for (const ord of backup.orders || []) {
    const data = {
      ...ord,
      createdAt: new Date(ord.createdAt),
      updatedAt: new Date(ord.updatedAt),
    };
    await prisma.order.upsert({
      where: { id: ord.id },
      update: data,
      create: data,
    });
  }

  for (const item of backup.orderItems || []) {
    await prisma.orderItem.upsert({
      where: { id: item.id },
      update: item,
      create: item,
    });
  }

  for (const pay of backup.orderPayments || []) {
    const data = { ...pay, createdAt: new Date(pay.createdAt) };
    await prisma.orderPayment.upsert({
      where: { id: pay.id },
      update: data,
      create: data,
    });
  }

  for (const h of backup.orderStatusHistory || []) {
    const data = { ...h, createdAt: new Date(h.createdAt) };
    await prisma.orderStatusHistory.upsert({
      where: { id: h.id },
      update: data,
      create: data,
    });
  }

  console.log('✅ Importação concluída para PostgreSQL!');
  console.log({
    categories: (backup.categories || []).length,
    deliveryZones: (backup.deliveryZones || []).length,
    products: (backup.products || []).length,
    customizationGroups: (backup.customizationGroups || []).length,
    customizationOptions: (backup.customizationOptions || []).length,
    reviews: (backup.reviews || []).length,
    orders: (backup.orders || []).length,
    orderItems: (backup.orderItems || []).length,
    orderPayments: (backup.orderPayments || []).length,
    orderStatusHistory: (backup.orderStatusHistory || []).length,
  });
}

main()
  .catch((e) => {
    console.error('❌ Erro ao importar backup:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
