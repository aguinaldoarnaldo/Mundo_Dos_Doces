import { Prisma } from '@prisma/client';
import {
  CategoryId,
  Order,
  OrderStatus,
  OrderType,
  PaymentMethod,
  PaymentStatus,
  Product,
  SelectedOption,
} from '@/types';

export const ORDER_INCLUDE = {
  items: true,
  payments: {
    orderBy: { createdAt: 'asc' as const },
  },
  statusHistory: {
    orderBy: { createdAt: 'asc' as const },
  },
} satisfies Prisma.OrderInclude;

export type ProductWithGroups = Prisma.ProductGetPayload<{
  include: {
    customizationGroups: {
      include: { options: true };
    };
  };
}>;

export type OrderWithItems = Prisma.OrderGetPayload<{
  include: typeof ORDER_INCLUDE;
}>;

export function serializeProduct(p: ProductWithGroups): Product {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    category: p.categoryId as CategoryId,
    description: p.description,
    ingredients: p.ingredients ?? undefined,
    price: p.price,
    initialDeposit: p.initialDeposit ?? undefined,
    currency: p.currency,
    image: p.image,
    badge: p.badge ?? undefined,
    isReadyDelivery: p.isReadyDelivery,
    leadTimeHours: p.leadTimeHours ?? undefined,
    portion: p.portion,
    rating: p.rating,
    reviewsCount: p.reviewsCount,
    stockQuantity: p.stockQuantity ?? undefined,
    isActive: p.isActive,
    customizationGroups: p.customizationGroups
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((g) => ({
        id: g.id,
        title: g.title,
        required: g.required,
        maxSelections: g.maxSelections ?? undefined,
        options: g.options
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((o) => ({
            id: o.id,
            name: o.name,
            priceDelta: o.priceDelta,
          })),
      })),
  };
}

export function serializeOrder(o: OrderWithItems): Order {
  const paidAmount = o.paidAmount ?? 0;
  const remainingAmount = Math.max(0, o.total - paidAmount);
  const initialDeposit = o.initialDeposit > 0 ? o.initialDeposit : Math.round(o.total * 0.5);

  return {
    id: o.id,
    code: o.code,
    createdAt: o.createdAt.toISOString(),
    status: o.status as OrderStatus,
    paymentStatus: o.paymentStatus as PaymentStatus,
    subtotal: o.subtotal,
    deliveryFee: o.deliveryFee,
    total: o.total,
    paidAmount,
    remainingAmount,
    initialDeposit,
    customer: {
      customerName: o.customerName,
      phone: o.customerPhone,
      email: o.customerEmail ?? undefined,
      orderType: o.orderType as OrderType,
      deliveryAddress: o.deliveryAddress ?? undefined,
      deliveryNeighborhood: o.deliveryNeighborhood ?? undefined,
      deliveryNotes: o.deliveryNotes ?? undefined,
      scheduleType: o.scheduleType as 'immediate' | 'scheduled',
      scheduledDate: o.scheduledDate ?? undefined,
      scheduledTime: o.scheduledTime ?? undefined,
      paymentMethod: o.paymentMethod as PaymentMethod,
      notes: o.notes ?? undefined,
    },
    items: o.items.map((item) => {
      let selectedOptions: SelectedOption[] = [];
      try {
        selectedOptions = JSON.parse(item.selectedOptionsJson);
      } catch {
        selectedOptions = [];
      }

      return {
        id: item.id,
        product: {
          id: item.productId ?? item.productSlug,
          name: item.productName,
          slug: item.productSlug,
          category: item.productCategory as CategoryId,
          description: '',
          price: item.unitPrice,
          currency: item.productCurrency,
          image: item.productImage,
          isReadyDelivery: true,
          portion: item.productPortion,
          rating: 5,
          reviewsCount: 0,
        },
        quantity: item.quantity,
        selectedOptions,
        specialInstructions: item.specialInstructions ?? undefined,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
      };
    }),
    payments: (o.payments || [])
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .map((p) => ({
        id: p.id,
        orderId: p.orderId,
        amount: p.amount,
        method: p.method as PaymentMethod,
        note: p.note ?? undefined,
        createdAt: p.createdAt.toISOString(),
      })),
    statusHistory: o.statusHistory
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .map((h) => ({
        id: h.id,
        fromStatus: (h.fromStatus as OrderStatus) ?? undefined,
        toStatus: h.toStatus as OrderStatus,
        note: h.note ?? undefined,
        createdAt: h.createdAt.toISOString(),
      })),
  };
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}
