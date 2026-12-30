export type CategoryId = 'todos' | 'bolos-gelados' | 'bolos-no-pote' | 'salgados' | 'doces' | 'bebidas';

export interface ProductOption {
  id: string;
  name: string;
  priceDelta: number; // additional price (can be 0)
}

export interface ProductCustomizationGroup {
  id: string;
  title: string;
  required: boolean;
  maxSelections?: number;
  options: ProductOption[];
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: CategoryId;
  description: string;
  ingredients?: string;
  price: number; // base price in Kz or currency units
  initialDeposit?: number; // fixed 1st installment per unit in Kz (defaults to 50% of unit price)
  currency: string;
  image: string;
  badge?: string; // e.g. "Mais Pedido", "Geladinho", "Novo", "Destaque"
  isReadyDelivery: boolean; // true = Pronta Entrega imediata; false = Sob Encomenda (ex: 24h)
  leadTimeHours?: number; // e.g., 24h para bolos inteiros
  portion: string; // e.g., "Pedaço 180g", "Pote 250ml", "Cento (100 un)", "Bolo 1.5kg"
  customizationGroups?: ProductCustomizationGroup[];
  rating: number;
  reviewsCount: number;
  stockQuantity?: number;
  isActive?: boolean;
}

export interface ProductReview {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  comment?: string;
  createdAt: string;
}

export interface SelectedOption {
  groupId: string;
  groupTitle: string;
  optionId: string;
  optionName: string;
  priceDelta: number;
}

export interface CartItem {
  id: string; // unique cart item id (product id + hash of selections)
  product: Product;
  quantity: number;
  selectedOptions: SelectedOption[];
  specialInstructions?: string;
  unitPrice: number;
  totalPrice: number;
}

export type OrderType = 'delivery' | 'takeaway';
export type PaymentMethod = 'multicaixa_express' | 'transferencia' | 'dinheiro_entrega';

export interface OrderDetails {
  customerName: string;
  phone: string;
  email?: string;
  orderType: OrderType;
  deliveryAddress?: string;
  deliveryNeighborhood?: string;
  deliveryNotes?: string;
  scheduleType: 'immediate' | 'scheduled';
  scheduledDate?: string;
  scheduledTime?: string;
  paymentMethod: PaymentMethod;
  notes?: string;
}

export type OrderStatus =
  | 'aguardando_pagamento_inicial'
  | 'em_producao'
  | 'pronto'
  | 'saiu_para_entrega'
  | 'entregue'
  | 'cancelado'
  | 'pendente'
  | 'confirmado'
  | 'em_preparo';

export type PaymentStatus = 'pendente' | 'parcial' | 'pago' | 'falhou' | 'reembolsado';

export interface OrderPaymentEntry {
  id: string;
  orderId: string;
  amount: number;
  method: PaymentMethod;
  note?: string;
  createdAt: string;
}

export interface OrderStatusHistoryEntry {
  id: string;
  fromStatus?: OrderStatus;
  toStatus: OrderStatus;
  note?: string;
  createdAt: string;
}

export interface DeliveryZone {
  id: string;
  name: string;
  fee: number;
  estimatedMinutes: number;
  isActive: boolean;
}

export type BannerType = 'combo' | 'data_especial' | 'agenda' | 'parceria';
export type BannerTheme = 'amber' | 'rose' | 'emerald' | 'stone';

export interface PromoBanner {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  type: BannerType;
  image?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  theme: BannerTheme;
  sortOrder: number;
  isActive: boolean;
  startsAt?: string;
  endsAt?: string;
  createdAt: string;
}

export interface Order {
  id: string;
  code: string;
  createdAt: string;
  customer: OrderDetails;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paidAmount: number;
  remainingAmount: number;
  initialDeposit: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  payments: OrderPaymentEntry[];
  statusHistory?: OrderStatusHistoryEntry[];
}

