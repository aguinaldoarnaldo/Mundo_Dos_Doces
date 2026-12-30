import { PrismaClient } from '@prisma/client';
import { CATEGORIES, INITIAL_PRODUCTS } from '../src/data/mockProducts';

const prisma = new PrismaClient();

const DELIVERY_ZONES = [
  { id: 'central', name: 'Central', fee: 1500, estimatedMinutes: 45 },
  { id: 'maianga', name: 'Maianga', fee: 1500, estimatedMinutes: 45 },
  { id: 'miramar', name: 'Miramar', fee: 1800, estimatedMinutes: 50 },
  { id: 'talatona', name: 'Talatona', fee: 2500, estimatedMinutes: 60 },
  { id: 'kilamba', name: 'Kilamba', fee: 3000, estimatedMinutes: 75 },
  { id: 'outro', name: 'Outro', fee: 2000, estimatedMinutes: 60 },
];

async function main() {
  console.log('🌱 Seeding Mimo Gourmet database...');

  // 1. Categories
  for (let i = 0; i < CATEGORIES.length; i++) {
    const cat = CATEGORIES[i];
    if (cat.id === 'todos') continue;
    await prisma.category.upsert({
      where: { id: cat.id },
      update: {
        name: cat.name,
        slug: cat.id,
        icon: cat.icon,
        sortOrder: i,
      },
      create: {
        id: cat.id,
        name: cat.name,
        slug: cat.id,
        icon: cat.icon,
        sortOrder: i,
      },
    });
  }

  // 2. Delivery Zones
  for (const zone of DELIVERY_ZONES) {
    await prisma.deliveryZone.upsert({
      where: { id: zone.id },
      update: {
        name: zone.name,
        fee: zone.fee,
        estimatedMinutes: zone.estimatedMinutes,
        isActive: true,
      },
      create: {
        id: zone.id,
        name: zone.name,
        fee: zone.fee,
        estimatedMinutes: zone.estimatedMinutes,
        isActive: true,
      },
    });
  }

  // 3. Products + Customizations
  for (const p of INITIAL_PRODUCTS) {
    await prisma.product.upsert({
      where: { id: p.id },
      update: {
        name: p.name,
        slug: p.slug,
        categoryId: p.category,
        description: p.description,
        ingredients: p.ingredients ?? null,
        price: p.price,
        currency: p.currency,
        image: p.image,
        badge: p.badge ?? null,
        isReadyDelivery: p.isReadyDelivery,
        leadTimeHours: p.leadTimeHours ?? null,
        portion: p.portion,
        isActive: true,
      },
      create: {
        id: p.id,
        name: p.name,
        slug: p.slug,
        categoryId: p.category,
        description: p.description,
        ingredients: p.ingredients ?? null,
        price: p.price,
        currency: p.currency,
        image: p.image,
        badge: p.badge ?? null,
        isReadyDelivery: p.isReadyDelivery,
        leadTimeHours: p.leadTimeHours ?? null,
        portion: p.portion,
        rating: 5.0,
        reviewsCount: 0,
        isActive: true,
      },
    });

    if (p.customizationGroups) {
      for (let gIdx = 0; gIdx < p.customizationGroups.length; gIdx++) {
        const g = p.customizationGroups[gIdx];
        const groupId = `${p.id}__${g.id}`;

        await prisma.customizationGroup.upsert({
          where: { id: groupId },
          update: {
            title: g.title,
            required: g.required,
            maxSelections: g.maxSelections ?? null,
            sortOrder: gIdx,
          },
          create: {
            id: groupId,
            productId: p.id,
            title: g.title,
            required: g.required,
            maxSelections: g.maxSelections ?? null,
            sortOrder: gIdx,
          },
        });

        for (let oIdx = 0; oIdx < g.options.length; oIdx++) {
          const opt = g.options[oIdx];
          const optionId = `${groupId}__${opt.id}`;

          await prisma.customizationOption.upsert({
            where: { id: optionId },
            update: {
              name: opt.name,
              priceDelta: opt.priceDelta,
              sortOrder: oIdx,
            },
            create: {
              id: optionId,
              groupId,
              name: opt.name,
              priceDelta: opt.priceDelta,
              sortOrder: oIdx,
            },
          });
        }
      }
    }
  }

  console.log('✅ Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
