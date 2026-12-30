import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ORDER_INCLUDE, serializeOrder } from '@/lib/serializers';
import { createOrderSchema } from '@/lib/validators';
import { isAdminAuthenticated, unauthorizedResponse } from '@/lib/auth';
import { checkRateLimit } from '@/lib/rateLimit';
import { SelectedOption } from '@/types';

const DEFAULT_DELIVERY_FEE = 1500;

function generateOrderCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `MDD-${num}`;
}

export async function GET(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return unauthorizedResponse();
  }
  try {
    const { searchParams } = request.nextUrl;
    const status = searchParams.get('status');
    const search = searchParams.get('search')?.trim().toLowerCase();
    const code = searchParams.get('code')?.trim().toUpperCase();

    const orders = await prisma.order.findMany({
      where: {
        ...(status && status !== 'todos' ? { status } : {}),
        ...(code ? { code } : {}),
      },
      include: ORDER_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });

    const filtered = search
      ? orders.filter(
          (o) =>
            o.code.toLowerCase().includes(search) ||
            o.customerName.toLowerCase().includes(search) ||
            o.customerPhone.toLowerCase().includes(search)
        )
      : orders;

    return NextResponse.json({
      orders: filtered.map(serializeOrder),
    });
  } catch (error) {
    console.error('GET /api/orders error:', error);
    return NextResponse.json(
      { error: 'Erro ao carregar encomendas' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const limited = checkRateLimit(request, 'create-order', 10, 10 * 60 * 1000);
  if (limited) return limited;

  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Verifique os dados do pedido',
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { customer, items: requestedItems } = parsed.data;

    // Fetch all referenced products with their customization options from DB
    const productIds = Array.from(new Set(requestedItems.map((i) => i.productId)));
    const dbProducts = await prisma.product.findMany({
      where: {
        id: { in: productIds },
        isActive: true,
      },
      include: {
        customizationGroups: {
          include: { options: true },
        },
      },
    });

    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    // Validate items & compute authoritative prices server-side
    const orderItemsData: Array<{
      productId: string;
      productName: string;
      productSlug: string;
      productImage: string;
      productPortion: string;
      productCategory: string;
      productCurrency: string;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
      specialInstructions: string | null;
      selectedOptionsJson: string;
    }> = [];

    let subtotal = 0;
    let computedDeposit = 0;

    for (const reqItem of requestedItems) {
      const product = productMap.get(reqItem.productId);
      if (!product) {
        return NextResponse.json(
          { error: `Produto não encontrado ou indisponível: ${reqItem.productId}` },
          { status: 400 }
        );
      }

      if (product.stockQuantity !== null && product.stockQuantity < reqItem.quantity) {
        return NextResponse.json(
          {
            error: `Stock insuficiente para "${product.name}". Disponível: ${product.stockQuantity}`,
          },
          { status: 409 }
        );
      }

      const resolvedOptions: SelectedOption[] = [];
      let optionsDeltaTotal = 0;

      for (const reqOpt of reqItem.selectedOptions) {
        const group = product.customizationGroups.find((g) => g.id === reqOpt.groupId);
        if (!group) {
          return NextResponse.json(
            { error: `Grupo de opções inválido para "${product.name}"` },
            { status: 400 }
          );
        }
        const option = group.options.find((o) => o.id === reqOpt.optionId);
        if (!option) {
          return NextResponse.json(
            { error: `Opção inválida em "${group.title}" para "${product.name}"` },
            { status: 400 }
          );
        }

        optionsDeltaTotal += option.priceDelta;
        resolvedOptions.push({
          groupId: group.id,
          groupTitle: group.title,
          optionId: option.id,
          optionName: option.name,
          priceDelta: option.priceDelta,
        });
      }

      // Ensure every required customization group has at least one option selected
      for (const group of product.customizationGroups) {
        if (group.required) {
          const hasSelection = resolvedOptions.some((o) => o.groupId === group.id);
          if (!hasSelection) {
            return NextResponse.json(
              {
                error: `Selecione uma opção obrigatória em "${group.title}" para "${product.name}"`,
              },
              { status: 400 }
            );
          }
        }
      }

      const unitPrice = product.price + optionsDeltaTotal;
      const totalPrice = unitPrice * reqItem.quantity;
      subtotal += totalPrice;

      // Sum each product's configured initial installment (fallback to 50% of unit price)
      const unitDeposit =
        product.initialDeposit !== null && product.initialDeposit !== undefined
          ? Math.min(product.initialDeposit, unitPrice)
          : Math.round(unitPrice * 0.5);
      computedDeposit += unitDeposit * reqItem.quantity;

      orderItemsData.push({
        productId: product.id,
        productName: product.name,
        productSlug: product.slug,
        productImage: product.image,
        productPortion: product.portion,
        productCategory: product.categoryId,
        productCurrency: product.currency,
        quantity: reqItem.quantity,
        unitPrice,
        totalPrice,
        specialInstructions: reqItem.specialInstructions?.trim() || null,
        selectedOptionsJson: JSON.stringify(resolvedOptions),
      });
    }

    // Calculate delivery fee server-side based on DeliveryZone table
    let deliveryFee = 0;
    if (customer.orderType === 'delivery') {
      const neighborhood = customer.deliveryNeighborhood?.trim();
      if (neighborhood) {
        const zone = await prisma.deliveryZone.findFirst({
          where: {
            OR: [
              { id: neighborhood.toLowerCase() },
              { name: neighborhood },
            ],
            isActive: true,
          },
        });
        deliveryFee = zone ? zone.fee : DEFAULT_DELIVERY_FEE;
      } else {
        deliveryFee = DEFAULT_DELIVERY_FEE;
      }
    }

    const total = subtotal + deliveryFee;
    const initialDeposit = Math.min(total, Math.max(0, computedDeposit));

    // Generate unique order code
    let code = generateOrderCode();
    for (let attempt = 0; attempt < 5; attempt++) {
      const exists = await prisma.order.findUnique({ where: { code } });
      if (!exists) break;
      code = generateOrderCode();
    }

    // Create order, items, stock decrement (if tracked), and initial status history atomically
    const createdOrder = await prisma.$transaction(async (tx) => {
      for (const reqItem of requestedItems) {
        const product = productMap.get(reqItem.productId);
        if (product && product.stockQuantity !== null) {
          await tx.product.update({
            where: { id: product.id },
            data: { stockQuantity: { decrement: reqItem.quantity } },
          });
        }
      }

      return tx.order.create({
        data: {
          code,
          status: 'aguardando_pagamento_inicial',
          paymentStatus: 'pendente',
          paidAmount: 0,
          initialDeposit,
          customerName: customer.customerName,
          customerPhone: customer.phone,
          customerEmail: customer.email || null,
          orderType: customer.orderType,
          deliveryAddress:
            customer.orderType === 'delivery' ? customer.deliveryAddress ?? null : null,
          deliveryNeighborhood:
            customer.orderType === 'delivery' ? customer.deliveryNeighborhood ?? null : null,
          deliveryNotes: customer.deliveryNotes || null,
          scheduleType: customer.scheduleType,
          scheduledDate:
            customer.scheduleType === 'scheduled' ? customer.scheduledDate ?? null : null,
          scheduledTime:
            customer.scheduleType === 'scheduled' ? customer.scheduledTime ?? null : null,
          paymentMethod: customer.paymentMethod,
          notes: customer.notes || null,
          subtotal,
          deliveryFee,
          total,
          currency: 'Kz',
          items: {
            create: orderItemsData,
          },
          statusHistory: {
            create: {
              fromStatus: null,
              toStatus: 'aguardando_pagamento_inicial',
              note: `Pedido criado — aguardando primeira prestação (${initialDeposit.toLocaleString('pt-AO')} Kz)`,
            },
          },
        },
        include: ORDER_INCLUDE,
      });
    });

    return NextResponse.json(
      { order: serializeOrder(createdOrder) },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/orders error:', error);
    return NextResponse.json(
      { error: 'Erro ao registar encomenda' },
      { status: 500 }
    );
  }
}
