import { z } from 'zod';

export const ORDER_STATUSES = [
  'aguardando_pagamento_inicial',
  'em_producao',
  'pronto',
  'saiu_para_entrega',
  'entregue',
  'cancelado',
  'pendente',
  'confirmado',
  'em_preparo',
] as const;

export const PAYMENT_STATUSES = [
  'pendente',
  'parcial',
  'pago',
  'falhou',
  'reembolsado',
] as const;

export const ORDER_TYPES = ['delivery', 'takeaway'] as const;
export const SCHEDULE_TYPES = ['immediate', 'scheduled'] as const;
export const PAYMENT_METHODS = [
  'multicaixa_express',
  'transferencia',
  'dinheiro_entrega',
] as const;

export const createOrderItemSchema = z.object({
  productId: z.string().min(1, 'Produto inválido'),
  quantity: z.number().int().min(1, 'Quantidade mínima é 1').max(100, 'Quantidade máxima é 100'),
  selectedOptions: z
    .array(
      z.object({
        groupId: z.string().min(1),
        optionId: z.string().min(1),
      })
    )
    .default([]),
  specialInstructions: z.string().max(500).optional(),
});

export const createOrderSchema = z
  .object({
    customer: z.object({
      customerName: z.string().trim().min(2, 'Informe o seu nome completo').max(120),
      phone: z.string().trim().min(6, 'Informe um número de telefone válido').max(30),
      email: z.string().trim().email('E-mail inválido').optional().or(z.literal('')),
      orderType: z.enum(ORDER_TYPES),
      deliveryAddress: z.string().trim().max(250).optional(),
      deliveryNeighborhood: z.string().trim().max(80).optional(),
      deliveryNotes: z.string().trim().max(250).optional(),
      scheduleType: z.enum(SCHEDULE_TYPES),
      scheduledDate: z.string().trim().optional(),
      scheduledTime: z.string().trim().optional(),
      paymentMethod: z.enum(PAYMENT_METHODS),
      notes: z.string().trim().max(500).optional(),
    }),
    items: z.array(createOrderItemSchema).min(1, 'O pedido precisa de pelo menos 1 item'),
  })
  .superRefine((data, ctx) => {
    if (data.customer.orderType === 'delivery' && !data.customer.deliveryAddress) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['customer', 'deliveryAddress'],
        message: 'Endereço de entrega é obrigatório para entregas ao domicílio',
      });
    }
    if (data.customer.scheduleType === 'scheduled' && !data.customer.scheduledDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['customer', 'scheduledDate'],
        message: 'Selecione a data pretendida para o agendamento',
      });
    }
  });

export const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  note: z.string().trim().max(300).optional(),
});

export const updatePaymentStatusSchema = z.object({
  paymentStatus: z.enum(PAYMENT_STATUSES),
});

export const createOrderPaymentSchema = z.object({
  amount: z.number().int().min(1, 'O valor da prestação deve ser maior que zero'),
  method: z.enum(PAYMENT_METHODS),
  note: z.string().trim().max(250).optional(),
});

export const CATEGORY_ICONS = [
  'Cake',
  'Package',
  'Utensils',
  'Cookie',
  'Coffee',
  'Sparkles',
] as const;

export const createCategorySchema = z.object({
  name: z.string().trim().min(2, 'O nome deve ter pelo menos 2 caracteres').max(60),
  icon: z.enum(CATEGORY_ICONS).default('Cake'),
  sortOrder: z.number().int().min(0).max(999).optional(),
});

export const updateCategorySchema = createCategorySchema.partial();

const imagePathSchema = z
  .string()
  .trim()
  .min(1, 'Selecione uma imagem do dispositivo')
  .refine(
    (val) =>
      val.startsWith('/api/uploads/') ||
      val.startsWith('/') ||
      /^https?:\/\//i.test(val),
    'Imagem inválida. Carregue um ficheiro do seu dispositivo.'
  );

export const createProductSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(160).optional(),
  categoryId: z.string().min(1),
  description: z.string().trim().min(5).max(1000),
  ingredients: z.string().trim().max(600).optional(),
  price: z.number().int().min(1, 'Preço deve ser maior que zero'),
  initialDeposit: z.number().int().min(0, 'A prestação não pode ser negativa').optional().nullable(),
  currency: z.string().default('Kz'),
  image: imagePathSchema,
  badge: z.string().trim().max(60).optional(),
  isReadyDelivery: z.boolean().default(true),
  leadTimeHours: z.number().int().min(1).max(168).optional().nullable(),
  portion: z.string().trim().min(1).max(120),
  stockQuantity: z.number().int().min(0).optional().nullable(),
  isActive: z.boolean().default(true),
});

export const updateProductSchema = createProductSchema.partial();

export const createReviewSchema = z.object({
  authorName: z.string().trim().min(2, 'Informe o seu nome (mín. 2 letras)').max(80),
  rating: z.number().int().min(1, 'Escolha entre 1 e 5 estrelas').max(5),
  comment: z.string().trim().max(500, 'Comentário máximo de 500 caracteres').optional(),
});

export const createDeliveryZoneSchema = z.object({
  name: z.string().trim().min(2, 'O nome do bairro deve ter pelo menos 2 caracteres').max(80),
  fee: z.number().int().min(0, 'A taxa não pode ser negativa'),
  estimatedMinutes: z.number().int().min(5, 'Mínimo 5 minutos').max(600).default(45),
  isActive: z.boolean().default(true),
});

export const updateDeliveryZoneSchema = createDeliveryZoneSchema.partial();

export const BANNER_TYPES = ['combo', 'data_especial', 'agenda', 'parceria'] as const;
export const BANNER_THEMES = ['amber', 'rose', 'emerald', 'stone'] as const;

const optionalImageSchema = z
  .string()
  .trim()
  .refine(
    (val) =>
      val === '' ||
      val.startsWith('/api/uploads/') ||
      val.startsWith('/') ||
      /^https?:\/\//i.test(val),
    'Imagem inválida. Carregue um ficheiro do seu dispositivo.'
  )
  .optional()
  .nullable();

const optionalUrlSchema = z
  .string()
  .trim()
  .max(300)
  .refine(
    (val) =>
      val === '' ||
      val.startsWith('/') ||
      val.startsWith('#') ||
      /^https?:\/\//i.test(val),
    'Link inválido. Use https://..., /caminho ou #seccao.'
  )
  .optional()
  .nullable();

export const createBannerSchema = z.object({
  title: z.string().trim().min(2, 'O título deve ter pelo menos 2 caracteres').max(120),
  subtitle: z.string().trim().max(260).optional().nullable(),
  badge: z.string().trim().max(40).optional().nullable(),
  type: z.enum(BANNER_TYPES).default('combo'),
  image: optionalImageSchema,
  ctaLabel: z.string().trim().max(40).optional().nullable(),
  ctaUrl: optionalUrlSchema,
  theme: z.enum(BANNER_THEMES).default('amber'),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
  startsAt: z.string().trim().optional().nullable(),
  endsAt: z.string().trim().optional().nullable(),
});

export const updateBannerSchema = createBannerSchema.partial();

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type CreateReviewInput = z.infer<typeof createReviewSchema>;
