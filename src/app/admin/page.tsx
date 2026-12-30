'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';
import {
  ChefHat,
  Lock,
  LogOut,
  ArrowLeft,
  Package,
  ClipboardList,
  Plus,
  Pencil,
  RotateCcw,
  Search,
  CheckCircle,
  Truck,
  MapPin,
  Phone,
  Eye,
  EyeOff,
  X,
  AlertCircle,
  Sparkles,
  Power,
  Tags,
  Trash2,
  Upload,
  ImageIcon,
  Cake,
  Utensils,
  Cookie,
  Coffee,
  Loader2,
  Banknote,
  Wallet,
  Megaphone,
  CalendarHeart,
  Clock,
  Handshake,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import {
  BannerTheme,
  BannerType,
  CategoryId,
  DeliveryZone,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  PromoBanner,
} from '@/types';

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
  icon: string;
  sortOrder?: number;
  productCount: number;
}

const ICON_OPTIONS = [
  { id: 'Cake', label: 'Bolo', Icon: Cake },
  { id: 'Package', label: 'Pote / Caixa', Icon: Package },
  { id: 'Utensils', label: 'Salgados', Icon: Utensils },
  { id: 'Cookie', label: 'Doces', Icon: Cookie },
  { id: 'Coffee', label: 'Bebidas', Icon: Coffee },
  { id: 'Sparkles', label: 'Especial', Icon: Sparkles },
] as const;

const iconMap = {
  Cake,
  Package,
  Utensils,
  Cookie,
  Coffee,
  Sparkles,
};

const STATUS_LABELS: Record<OrderStatus, { label: string; color: string }> = {
  aguardando_pagamento_inicial: {
    label: 'Aguardando pagamento inicial',
    color: 'text-[#4A4A46] bg-[#F2F2EE] border-[#E5E5E0]',
  },
  em_producao: {
    label: 'Em produção',
    color: 'text-[#1A1A1A] bg-[#F2F2EE] border-[#E5E5E0]',
  },
  pendente: {
    label: 'Aguardando pagamento inicial',
    color: 'text-[#4A4A46] bg-[#F2F2EE] border-[#E5E5E0]',
  },
  confirmado: {
    label: 'Em produção',
    color: 'text-[#1A1A1A] bg-[#F2F2EE] border-[#E5E5E0]',
  },
  em_preparo: {
    label: 'Em produção',
    color: 'text-[#1A1A1A] bg-[#F2F2EE] border-[#E5E5E0]',
  },
  pronto: {
    label: 'Pronto',
    color: 'text-[#1A1A1A] bg-[#F2F2EE] border-[#E5E5E0]',
  },
  saiu_para_entrega: {
    label: 'Em entrega',
    color: 'text-[#1A1A1A] bg-[#F2F2EE] border-[#E5E5E0]',
  },
  entregue: {
    label: 'Entregue',
    color: 'text-[#4A4A46] bg-[#F2F2EE] border-[#E5E5E0]',
  },
  cancelado: {
    label: 'Cancelado',
    color: 'text-[#C81E1E] bg-[#FDF2F2] border-[#F5C2C2]',
  },
};

const PAYMENT_STATUS_META: Record<PaymentStatus, { label: string; badge: string }> = {
  pendente: { label: 'por pagar', badge: 'text-[#4A4A46]' },
  parcial: { label: 'parcial', badge: 'text-[#15803D]' },
  pago: { label: 'pago', badge: 'text-[#15803D]' },
  falhou: { label: 'falhou', badge: 'text-[#C81E1E]' },
  reembolsado: { label: 'reembolsado', badge: 'text-[#4A4A46]' },
};

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  multicaixa_express: 'Multicaixa Express',
  transferencia: 'Transferência / IBAN',
  dinheiro_entrega: 'Dinheiro',
};

function getOrderDeliveryDate(order: Order): Date {
  if (order.customer.scheduleType === 'scheduled' && order.customer.scheduledDate) {
    const [year, month, day] = order.customer.scheduledDate.split('-').map(Number);
    const timePart = (order.customer.scheduledTime || '09:00').split(':').map(Number);
    const hours = Number.isFinite(timePart[0]) ? timePart[0] : 9;
    const minutes = Number.isFinite(timePart[1]) ? timePart[1] : 0;
    if (year && month && day) {
      return new Date(year, month - 1, day, hours, minutes);
    }
  }
  return new Date(order.createdAt);
}

function formatDeliveryDateTime(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}/${month}, ${hours}:${minutes}`;
}

function formatPaymentDateTime(dateStr: string): string {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  return formatDeliveryDateTime(d);
}

function getDeliveryUrgency(
  order: Order
): { label: string; isOverdue: boolean } | null {
  if (order.status === 'entregue' || order.status === 'cancelado') {
    return null;
  }
  const delivery = getOrderDeliveryDate(order);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfDelivery = new Date(
    delivery.getFullYear(),
    delivery.getMonth(),
    delivery.getDate()
  );
  const diffDays = Math.round(
    (startOfDelivery.getTime() - startOfToday.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    return {
      label:
        overdueDays === 1
          ? 'Atrasada há 1 dia'
          : `Atrasada há ${overdueDays} dias`,
      isOverdue: true,
    };
  }
  if (diffDays === 0) {
    return { label: 'Hoje', isOverdue: false };
  }
  if (diffDays === 1) {
    return { label: 'Amanhã', isOverdue: false };
  }
  return null;
}

function getNextOrderAction(
  order: Order
): { label: string; type: 'payment' } | { label: string; type: 'status'; status: OrderStatus } | null {
  switch (order.status) {
    case 'aguardando_pagamento_inicial':
    case 'pendente':
      return order.remainingAmount > 0
        ? { label: 'Confirmar pagamento inicial', type: 'payment' }
        : { label: 'Iniciar produção', type: 'status', status: 'em_producao' };
    case 'em_producao':
    case 'confirmado':
    case 'em_preparo':
      return { label: 'Marcar como pronto', type: 'status', status: 'pronto' };
    case 'pronto':
      return order.customer.orderType === 'takeaway'
        ? { label: 'Marcar como levantado', type: 'status', status: 'entregue' }
        : { label: 'Marcar em entrega', type: 'status', status: 'saiu_para_entrega' };
    case 'saiu_para_entrega':
      return { label: 'Marcar como entregue', type: 'status', status: 'entregue' };
    default:
      return null;
  }
}

const EMPTY_PRODUCT_FORM = {
  name: '',
  categoryId: '' as CategoryId,
  description: '',
  ingredients: '',
  price: '',
  initialDeposit: '',
  image: '',
  badge: '',
  portion: '',
  isReadyDelivery: true,
  leadTimeHours: '24',
  stockQuantity: '',
  isActive: true,
};

const EMPTY_CATEGORY_FORM = {
  name: '',
  icon: 'Cake',
  sortOrder: '0',
};

export default function AdminPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<'orders' | 'catalog' | 'categories' | 'zones' | 'banners'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZone[]>([]);
  const [banners, setBanners] = useState<PromoBanner[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [feedbackError, setFeedbackError] = useState('');
  const [feedbackSuccess, setFeedbackSuccess] = useState('');

  // Orders filters & UI state
  const [statusFilter, setStatusFilter] = useState<string>('todos');
  const [orderSearch, setOrderSearch] = useState('');
  const [expandedPayments, setExpandedPayments] = useState<Record<string, boolean>>({});
  const [openStatusMenuOrderId, setOpenStatusMenuOrderId] = useState<string | null>(null);
  const [openStatusMenuUpwards, setOpenStatusMenuUpwards] = useState(false);

  useEffect(() => {
    if (!openStatusMenuOrderId) return;
    const handleOutsideClick = () => setOpenStatusMenuOrderId(null);
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [openStatusMenuOrderId]);

  const toggleOrderPayments = (orderId: string) => {
    setExpandedPayments((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  const handleCancelOrder = (order: Order) => {
    if (
      !window.confirm(
        `Tens a certeza que queres cancelar a encomenda ${order.code} de ${order.customer.customerName}?`
      )
    ) {
      return;
    }
    void handleUpdateOrderStatus(order.id, 'cancelado');
  };

  // Payment / Installment modal
  const [paymentModalOrder, setPaymentModalOrder] = useState<Order | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethodInput, setPaymentMethodInput] = useState<PaymentMethod>('multicaixa_express');
  const [paymentNote, setPaymentNote] = useState('');
  const [savingPayment, setSavingPayment] = useState(false);
  const [paymentFormError, setPaymentFormError] = useState('');

  // Catalog filters & modal
  const [catFilter, setCatFilter] = useState<string>('todos');
  const [productSearch, setProductSearch] = useState('');
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const [productFormError, setProductFormError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Category modal
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryOption | null>(null);
  const [categoryForm, setCategoryForm] = useState(EMPTY_CATEGORY_FORM);
  const [savingCategory, setSavingCategory] = useState(false);
  const [categoryFormError, setCategoryFormError] = useState('');

  // Delivery Zone modal
  const [isZoneModalOpen, setIsZoneModalOpen] = useState(false);
  const [editingZone, setEditingZone] = useState<DeliveryZone | null>(null);
  const [zoneForm, setZoneForm] = useState({ name: '', fee: '', estimatedMinutes: '45', isActive: true });
  const [savingZone, setSavingZone] = useState(false);
  const [zoneFormError, setZoneFormError] = useState('');

  // Promo Banner modal
  const [isBannerModalOpen, setIsBannerModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<PromoBanner | null>(null);
  const [bannerForm, setBannerForm] = useState({
    title: '',
    subtitle: '',
    badge: '',
    type: 'combo' as BannerType,
    image: '',
    ctaMode: 'whatsapp' as 'none' | 'whatsapp' | 'custom',
    ctaLabel: 'Encomendar no WhatsApp',
    ctaUrl: '',
    theme: 'amber' as BannerTheme,
    sortOrder: '0',
    isActive: true,
    startsAt: '',
    endsAt: '',
  });
  const [savingBanner, setSavingBanner] = useState(false);
  const [uploadingBannerImage, setUploadingBannerImage] = useState(false);
  const [bannerFormError, setBannerFormError] = useState('');
  const bannerFileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (message: string, isError = false) => {
    if (isError) {
      setFeedbackError(message);
      setFeedbackSuccess('');
      setTimeout(() => setFeedbackError(''), 4500);
    } else {
      setFeedbackSuccess(message);
      setFeedbackError('');
      setTimeout(() => setFeedbackSuccess(''), 3000);
    }
  };

  const loadAdminData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [ordersRes, productsRes, catsRes, zonesRes, bannersRes] = await Promise.all([
        fetch('/api/orders', { cache: 'no-store' }),
        fetch('/api/products?includeInactive=true', { cache: 'no-store' }),
        fetch('/api/categories', { cache: 'no-store' }),
        fetch('/api/delivery-zones?includeInactive=true', { cache: 'no-store' }),
        fetch('/api/banners?includeInactive=true', { cache: 'no-store' }),
      ]);

      if (ordersRes.status === 401) {
        setAuthenticated(false);
        return;
      }

      if (ordersRes.ok) {
        const data = await ordersRes.json();
        setOrders(data.orders || []);
      }
      if (productsRes.ok) {
        const data = await productsRes.json();
        setProducts(data.products || []);
      }
      if (catsRes.ok) {
        const data = await catsRes.json();
        setCategories(data.categories || []);
      }
      if (zonesRes.ok) {
        const data = await zonesRes.json();
        setDeliveryZones(data.zones || []);
      }
      if (bannersRes.ok) {
        const data = await bannersRes.json();
        setBanners(data.banners || []);
      }
    } catch {
      showToast('Erro ao carregar dados do servidor.', true);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        setAuthenticated(Boolean(data.authenticated));
      })
      .catch(() => {
        setAuthenticated(false);
      })
      .finally(() => {
        setAuthChecked(true);
      });
  }, []);

  useEffect(() => {
    if (authenticated) {
      void loadAdminData();
    }
  }, [authenticated, loadAdminData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || 'Palavra-passe incorreta.');
        return;
      }
      setPassword('');
      setAuthenticated(true);
    } catch {
      setLoginError('Erro de ligação ao servidor.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setAuthenticated(false);
    setOrders([]);
    setProducts([]);
    setCategories([]);
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Erro ao atualizar estado.', true);
        return;
      }
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      showToast(`Estado atualizado para "${STATUS_LABELS[status].label}".`);
    } catch {
      showToast('Erro ao comunicar com a API.', true);
    }
  };

  const openPaymentModal = (order: Order) => {
    setPaymentModalOrder(order);
    const suggested =
      order.paidAmount === 0
        ? Math.min(order.initialDeposit, order.remainingAmount)
        : order.remainingAmount;
    setPaymentAmount(String(suggested));
    setPaymentMethodInput(order.customer.paymentMethod);
    setPaymentNote(
      order.paidAmount === 0 ? 'Primeira prestação confirmada' : 'Liquidação do saldo restante'
    );
    setPaymentFormError('');
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentModalOrder) return;
    setPaymentFormError('');

    const parsedAmount = Number(paymentAmount);
    if (!Number.isInteger(parsedAmount) || parsedAmount <= 0) {
      setPaymentFormError('Informe um valor inteiro maior que zero (em Kz).');
      return;
    }

    setSavingPayment(true);
    try {
      const res = await fetch(`/api/orders/${paymentModalOrder.id}/payments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: parsedAmount,
          method: paymentMethodInput,
          note: paymentNote.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPaymentFormError(data.error || 'Erro ao registar prestação.');
        return;
      }

      setOrders((prev) =>
        prev.map((o) => (o.id === paymentModalOrder.id ? data.order : o))
      );
      setPaymentModalOrder(null);
      showToast(
        data.movedToProduction
          ? '1.ª prestação confirmada! A encomenda entrou automaticamente Em Produção.'
          : 'Pagamento registado com sucesso!'
      );
    } catch {
      setPaymentFormError('Erro de ligação ao servidor.');
    } finally {
      setSavingPayment(false);
    }
  };

  const handleDeletePayment = async (orderId: string, paymentId: string) => {
    if (!window.confirm('Remover este registo de pagamento?')) return;
    try {
      const res = await fetch(
        `/api/orders/${orderId}/payments?paymentId=${encodeURIComponent(paymentId)}`,
        { method: 'DELETE' }
      );
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Erro ao remover pagamento.', true);
        return;
      }
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      showToast('Pagamento removido e saldo recalculado.');
    } catch {
      showToast('Erro ao comunicar com o servidor.', true);
    }
  };

  // --- Image Upload from Device ---
  const uploadImageFile = async (file: File) => {
    setProductFormError('');

    if (!file.type.startsWith('image/')) {
      setProductFormError('Selecione um ficheiro de imagem válido (JPG, PNG, WEBP ou GIF).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setProductFormError('A imagem excede o limite de 5 MB.');
      return;
    }

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/uploads', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setProductFormError(data.error || 'Erro ao carregar imagem.');
        return;
      }
      setProductForm((prev) => ({ ...prev, image: data.url }));
    } catch {
      setProductFormError('Falha ao enviar a imagem para o servidor.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void uploadImageFile(file);
    }
    e.target.value = '';
  };

  const handleImageDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingImage(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void uploadImageFile(file);
    }
  };

  // --- Products CRUD ---
  const openNewProductModal = () => {
    if (categories.length === 0) {
      showToast('Crie primeiro pelo menos uma categoria na aba "Categorias".', true);
      setActiveTab('categories');
      return;
    }
    setEditingProduct(null);
    setProductForm({
      ...EMPTY_PRODUCT_FORM,
      categoryId: (categories[0]?.id as CategoryId) || 'bolos-gelados',
    });
    setProductFormError('');
    setIsProductModalOpen(true);
  };

  const openEditProductModal = (product: Product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      categoryId: product.category,
      description: product.description,
      ingredients: product.ingredients || '',
      price: String(product.price),
      initialDeposit:
        product.initialDeposit !== undefined ? String(product.initialDeposit) : '',
      image: product.image,
      badge: product.badge || '',
      portion: product.portion,
      isReadyDelivery: product.isReadyDelivery,
      leadTimeHours: product.leadTimeHours ? String(product.leadTimeHours) : '24',
      stockQuantity: product.stockQuantity !== undefined ? String(product.stockQuantity) : '',
      isActive: product.isActive !== false,
    });
    setProductFormError('');
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setProductFormError('');

    if (!productForm.image) {
      setProductFormError('Carregue uma foto do produto a partir do seu dispositivo.');
      return;
    }

    const parsedPrice = Number(productForm.price);
    if (!Number.isInteger(parsedPrice) || parsedPrice <= 0) {
      setProductFormError('O preço deve ser um número inteiro maior que zero (em Kz).');
      return;
    }

    const parsedDeposit =
      productForm.initialDeposit.trim() === ''
        ? null
        : Number(productForm.initialDeposit);
    if (
      parsedDeposit !== null &&
      (!Number.isInteger(parsedDeposit) || parsedDeposit < 0)
    ) {
      setProductFormError('A primeira prestação deve ser um número inteiro válido (ou vazia).');
      return;
    }
    if (parsedDeposit !== null && parsedDeposit > parsedPrice) {
      setProductFormError('A primeira prestação não pode ser maior que o preço do produto.');
      return;
    }

    const payload = {
      name: productForm.name.trim(),
      categoryId: productForm.categoryId,
      description: productForm.description.trim(),
      ingredients: productForm.ingredients.trim() || undefined,
      price: parsedPrice,
      initialDeposit: parsedDeposit,
      currency: 'Kz',
      image: productForm.image,
      badge: productForm.badge.trim() || undefined,
      portion: productForm.portion.trim(),
      isReadyDelivery: productForm.isReadyDelivery,
      leadTimeHours: productForm.isReadyDelivery
        ? null
        : Math.max(1, Number(productForm.leadTimeHours) || 24),
      stockQuantity:
        productForm.stockQuantity.trim() === ''
          ? null
          : Math.max(0, Number(productForm.stockQuantity) || 0),
      isActive: productForm.isActive,
    };

    setSavingProduct(true);
    try {
      const url = editingProduct
        ? `/api/products/${editingProduct.id}`
        : '/api/products';
      const method = editingProduct ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setProductFormError(data.error || 'Erro ao guardar produto. Verifique os campos.');
        return;
      }

      if (editingProduct) {
        setProducts((prev) =>
          prev.map((p) => (p.id === editingProduct.id ? data.product : p))
        );
        showToast('Produto atualizado com sucesso!');
      } else {
        setProducts((prev) => [data.product, ...prev]);
        showToast('Novo produto adicionado ao cardápio!');
      }
      setIsProductModalOpen(false);
      void loadAdminData(); // Refresh category product counts
    } catch {
      setProductFormError('Erro ao comunicar com o servidor.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleProductActive = async (product: Product) => {
    const nextActive = product.isActive === false;
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: nextActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Erro ao alterar disponibilidade.', true);
        return;
      }
      setProducts((prev) => prev.map((p) => (p.id === product.id ? data.product : p)));
      showToast(nextActive ? 'Produto ativado na loja!' : 'Produto desativado (oculto na loja).');
      void loadAdminData();
    } catch {
      showToast('Erro ao comunicar com o servidor.', true);
    }
  };

  // --- Categories CRUD ---
  const openNewCategoryModal = () => {
    setEditingCategory(null);
    const nextOrder = categories.length + 1;
    setCategoryForm({
      name: '',
      icon: 'Cake',
      sortOrder: String(nextOrder),
    });
    setCategoryFormError('');
    setIsCategoryModalOpen(true);
  };

  const openEditCategoryModal = (cat: CategoryOption) => {
    setEditingCategory(cat);
    setCategoryForm({
      name: cat.name,
      icon: cat.icon || 'Cake',
      sortOrder: String(cat.sortOrder ?? 0),
    });
    setCategoryFormError('');
    setIsCategoryModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setCategoryFormError('');

    const payload = {
      name: categoryForm.name.trim(),
      icon: categoryForm.icon,
      sortOrder: Math.max(0, Number(categoryForm.sortOrder) || 0),
    };

    setSavingCategory(true);
    try {
      const url = editingCategory
        ? `/api/categories/${editingCategory.id}`
        : '/api/categories';
      const method = editingCategory ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setCategoryFormError(data.error || 'Erro ao guardar categoria.');
        return;
      }

      if (editingCategory) {
        showToast('Categoria atualizada com sucesso!');
      } else {
        showToast('Nova categoria criada com sucesso!');
      }
      setIsCategoryModalOpen(false);
      await loadAdminData();
    } catch {
      setCategoryFormError('Erro ao comunicar com o servidor.');
    } finally {
      setSavingCategory(false);
    }
  };

  const handleDeleteCategory = async (cat: CategoryOption) => {
    if (!window.confirm(`Tem certeza que deseja eliminar a categoria "${cat.name}"?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/categories/${cat.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Erro ao eliminar categoria.', true);
        return;
      }
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
      showToast('Categoria eliminada com sucesso!');
    } catch {
      showToast('Erro ao comunicar com o servidor.', true);
    }
  };

  const filteredOrders = useMemo(() => {
    return orders
      .filter((o) => {
        let matchStatus = true;
        if (statusFilter === 'aguardando_pagamento_inicial') {
          matchStatus = o.status === 'aguardando_pagamento_inicial' || o.status === 'pendente';
        } else if (statusFilter === 'em_producao') {
          matchStatus =
            o.status === 'em_producao' || o.status === 'confirmado' || o.status === 'em_preparo';
        } else if (statusFilter === 'com_saldo') {
          matchStatus = o.status !== 'cancelado' && o.remainingAmount > 0;
        } else if (statusFilter !== 'todos') {
          matchStatus = o.status === statusFilter;
        }

        const q = orderSearch.trim().toLowerCase();
        const matchSearch =
          !q ||
          o.code.toLowerCase().includes(q) ||
          o.customer.customerName.toLowerCase().includes(q) ||
          o.customer.phone.toLowerCase().includes(q);
        return matchStatus && matchSearch;
      })
      .sort((a, b) => {
        const aClosed = a.status === 'entregue' || a.status === 'cancelado';
        const bClosed = b.status === 'entregue' || b.status === 'cancelado';
        if (aClosed !== bClosed) return aClosed ? 1 : -1;
        return getOrderDeliveryDate(a).getTime() - getOrderDeliveryDate(b).getTime();
      });
  }, [orders, statusFilter, orderSearch]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = catFilter === 'todos' || p.category === catFilter;
      const q = productSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [products, catFilter, productSearch]);

  const totalReceived = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'cancelado')
        .reduce((acc, o) => acc + (o.paidAmount || 0), 0),
    [orders]
  );

  const totalRemainingBalance = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'cancelado')
        .reduce((acc, o) => acc + (o.remainingAmount || 0), 0),
    [orders]
  );

  const awaitingPaymentCount = orders.filter(
    (o) => o.status === 'aguardando_pagamento_inicial' || o.status === 'pendente'
  ).length;
  const inProductionCount = orders.filter(
    (o) => o.status === 'em_producao' || o.status === 'confirmado' || o.status === 'em_preparo'
  ).length;
  const withBalanceCount = orders.filter(
    (o) => o.status !== 'cancelado' && o.remainingAmount > 0
  ).length;

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-amber-50/30 flex items-center justify-center p-4">
        <div className="text-sm font-semibold text-stone-500 animate-pulse">
          A verificar sessão...
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-stone-900 via-stone-800 to-amber-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-stone-200">
          <div className="text-center mb-6">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-amber-500 to-rose-500 flex items-center justify-center text-white shadow-lg shadow-rose-900/20 mb-3">
              <Lock className="w-7 h-7" />
            </div>
            <h1 className="font-display text-2xl font-extrabold text-stone-900">
              Admin — Mundo dos Doces E&amp;A
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              Área restrita para gestão de pedidos, produtos e categorias
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {loginError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5">
                Palavra-passe de Administrador
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoFocus
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite a palavra-passe..."
                  className="w-full pl-3.5 pr-10 py-3 text-base sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/25 focus:border-amber-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-700 hover:to-rose-700 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all active:scale-[0.98] disabled:opacity-50 text-sm"
            >
              {loggingIn ? 'A entrar...' : 'Entrar no Painel'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-stone-100 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-800 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar à loja</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#F7F7F5] text-[#1A1A1A]"
      style={{ fontFamily: "'DM Sans', system-ui, -apple-system, sans-serif" }}
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E5E5E0]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#B00036] text-white flex items-center justify-center shrink-0">
              <ChefHat className="w-5 h-5" />
            </div>
            <div className="truncate">
              <h1 className="font-semibold text-base sm:text-lg leading-tight truncate text-[#1A1A1A]">
                Mundo dos Doces E&amp;A
              </h1>
              <p className="text-xs text-[#4A4A46] hidden sm:block">
                Gestão de encomendas e cozinha
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => void loadAdminData()}
              disabled={loadingData}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-[#E5E5E0] bg-white hover:bg-[#F7F7F5] text-[#1A1A1A] transition-colors disabled:opacity-50"
              title="Atualizar dados"
            >
              <RotateCcw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
            </button>
            <Link
              href="/"
              className="min-h-[40px] flex items-center gap-1.5 px-3 rounded-lg border border-[#E5E5E0] bg-white hover:bg-[#F7F7F5] text-sm font-medium text-[#1A1A1A] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Ver loja</span>
            </Link>
            <button
              onClick={() => void handleLogout()}
              className="min-h-[40px] flex items-center gap-1.5 px-3 rounded-lg border border-[#E5E5E0] bg-white hover:bg-[#FDF2F2] text-sm font-medium text-[#C81E1E] transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-5">
        {/* Toasts */}
        {feedbackSuccess && (
          <div className="p-3 bg-white border border-[#15803D]/30 text-[#15803D] rounded-lg text-sm font-medium flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{feedbackSuccess}</span>
          </div>
        )}
        {feedbackError && (
          <div className="p-3 bg-white border border-[#C81E1E]/30 text-[#C81E1E] rounded-lg text-sm font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{feedbackError}</span>
          </div>
        )}

        {/* KPI Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-4 bg-white rounded-lg border border-[#E5E5E0] divide-y lg:divide-y-0 lg:divide-x divide-[#E5E5E0]">
          <div className="p-4 border-r border-[#E5E5E0] lg:border-r-0">
            <p className="text-xs text-[#4A4A46]">Aguardando pagamento inicial</p>
            <p className="text-2xl font-semibold text-[#1A1A1A] mt-1 tabular-nums">
              {awaitingPaymentCount}
            </p>
          </div>
          <div className="p-4">
            <p className="text-xs text-[#4A4A46]">Em produção</p>
            <p className="text-2xl font-semibold text-[#1A1A1A] mt-1 tabular-nums">
              {inProductionCount}
            </p>
          </div>
          <div className="p-4 border-r border-[#E5E5E0] lg:border-r-0">
            <p className="text-xs text-[#4A4A46]">Saldo por liquidar</p>
            <p className="text-xl sm:text-2xl font-semibold text-[#1A1A1A] mt-1 tabular-nums">
              {totalRemainingBalance.toLocaleString('pt-AO')}{' '}
              <span className="text-sm font-normal text-[#4A4A46]">Kz</span>
            </p>
          </div>
          <div className="p-4">
            <p className="text-xs text-[#4A4A46]">Total já recebido</p>
            <p className="text-xl sm:text-2xl font-semibold text-[#15803D] mt-1 tabular-nums">
              {totalReceived.toLocaleString('pt-AO')}{' '}
              <span className="text-sm font-normal">Kz</span>
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 border-b border-[#E5E5E0] overflow-x-auto scrollbar-none">
          {[
            {
              id: 'orders' as const,
              label: 'Encomendas',
              count: orders.length,
              Icon: ClipboardList,
            },
            {
              id: 'catalog' as const,
              label: 'Produtos',
              count: products.length,
              Icon: Package,
            },
            {
              id: 'categories' as const,
              label: 'Categorias',
              count: categories.length,
              Icon: Tags,
            },
            {
              id: 'zones' as const,
              label: 'Entregas',
              count: deliveryZones.length,
              Icon: MapPin,
            },
            {
              id: 'banners' as const,
              label: 'Banners',
              count: banners.length,
              Icon: Megaphone,
            },
          ].map(({ id, label, count, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`min-h-[44px] flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                  active
                    ? 'border-[#B00036] text-[#B00036]'
                    : 'border-transparent text-[#4A4A46] hover:text-[#1A1A1A]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>
                  {label} ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none text-sm">
                {[
                  { id: 'todos', label: `Todas (${orders.length})` },
                  {
                    id: 'aguardando_pagamento_inicial',
                    label: `Aguardando pagamento (${awaitingPaymentCount})`,
                  },
                  { id: 'em_producao', label: `Em produção (${inProductionCount})` },
                  { id: 'com_saldo', label: `Com saldo (${withBalanceCount})` },
                  {
                    id: 'pronto',
                    label: `Prontas (${orders.filter((o) => o.status === 'pronto').length})`,
                  },
                  {
                    id: 'entregue',
                    label: `Entregues (${orders.filter((o) => o.status === 'entregue').length})`,
                  },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setStatusFilter(f.id)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg font-medium whitespace-nowrap border transition-colors ${
                      statusFilter === f.id
                        ? 'bg-[#B00036] border-[#B00036] text-white'
                        : 'bg-white border-[#E5E5E0] text-[#4A4A46] hover:text-[#1A1A1A]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-[#4A4A46] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Procurar código, nome ou telefone..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="min-h-[40px] text-sm pl-9 pr-3 py-2 bg-white border border-[#E5E5E0] rounded-lg outline-hidden focus:border-[#B00036] w-full sm:w-64 text-[#1A1A1A] placeholder:text-[#4A4A46]"
                />
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="bg-white rounded-lg border border-[#E5E5E0] p-12 text-center">
                <ClipboardList className="w-9 h-9 text-[#4A4A46] mx-auto mb-2" />
                <h3 className="font-semibold text-[#1A1A1A] text-base">
                  Nenhuma encomenda encontrada
                </h3>
                <p className="text-sm text-[#4A4A46] mt-1">
                  As novas encomendas dos clientes aparecem aqui ordenadas por data de entrega.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map((order) => {
                  const statusCfg =
                    STATUS_LABELS[order.status] ||
                    STATUS_LABELS.aguardando_pagamento_inicial;
                  const payMeta =
                    PAYMENT_STATUS_META[order.paymentStatus] ||
                    PAYMENT_STATUS_META.pendente;
                  const deliveryDate = getOrderDeliveryDate(order);
                  const formattedDelivery = formatDeliveryDateTime(deliveryDate);
                  const urgency = getDeliveryUrgency(order);
                  const nextAction = getNextOrderAction(order);
                  const isPaymentsOpen = Boolean(expandedPayments[order.id]);
                  const isMenuOpen = openStatusMenuOrderId === order.id;
                  const isCancelled = order.status === 'cancelado';
                  const otherValues = Math.max(
                    0,
                    order.total - order.subtotal - order.deliveryFee
                  );
                  const otherStatuses: Array<[OrderStatus, string]> = (
                    [
                      ['aguardando_pagamento_inicial', 'Aguardando pagamento inicial'],
                      ['em_producao', 'Em produção'],
                      ['pronto', 'Pronto'],
                      ['saiu_para_entrega', 'Em entrega'],
                      ['entregue', 'Entregue'],
                    ] as Array<[OrderStatus, string]>
                  ).filter(([st]) => st !== order.status);

                  return (
                    <article
                      key={order.id}
                      className={`bg-white rounded-lg border ${
                        urgency?.isOverdue ? 'border-[#C81E1E]/50' : 'border-[#E5E5E0]'
                      } divide-y divide-[#E5E5E0]`}
                    >
                      {/* 1. Delivery date & urgency */}
                      <div className="px-4 py-3.5 sm:px-5 flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="text-base sm:text-lg font-semibold text-[#1A1A1A] tabular-nums">
                              {formattedDelivery}
                            </span>
                            {urgency && (
                              <span
                                className={`text-sm font-medium ${
                                  urgency.isOverdue
                                    ? 'text-[#C81E1E]'
                                    : 'text-[#1A1A1A]'
                                }`}
                              >
                                • {urgency.label}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#4A4A46]">
                            Encomenda {order.code}
                            {order.customer.scheduleType === 'immediate'
                              ? ' · Pronta entrega'
                              : ''}
                          </p>
                        </div>

                        <span
                          className={`text-xs font-medium px-2.5 py-1 rounded-md border ${statusCfg.color}`}
                        >
                          {statusCfg.label}
                        </span>
                      </div>

                      {/* 2. What to produce */}
                      <div className="px-4 py-3.5 sm:px-5 space-y-3">
                        {order.items.map((item) => (
                          <div key={item.id} className="flex items-start gap-3">
                            <img
                              src={item.product.image}
                              alt={item.product.name}
                              className="w-12 h-12 rounded-md object-cover bg-[#F2F2EE] shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm sm:text-base font-medium text-[#1A1A1A] leading-snug">
                                <span className="font-semibold tabular-nums">
                                  {item.quantity}×
                                </span>{' '}
                                {item.product.name}
                              </p>
                              {item.selectedOptions.length > 0 && (
                                <p className="text-sm text-[#4A4A46] mt-0.5">
                                  {item.selectedOptions
                                    .map((o) => o.optionName)
                                    .join(' · ')}
                                </p>
                              )}
                              {item.specialInstructions && (
                                <p className="text-sm text-[#1A1A1A] mt-0.5">
                                  Nota: {item.specialInstructions}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                        {order.customer.notes && (
                          <p className="text-sm text-[#4A4A46] pt-1">
                            Observação da encomenda: {order.customer.notes}
                          </p>
                        )}
                      </div>

                      {/* 3. Balance due & total breakdown */}
                      <div className="px-4 py-3.5 sm:px-5 space-y-2.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="text-sm sm:text-base font-semibold text-[#1A1A1A] tabular-nums">
                            {isCancelled ? (
                              <span className="text-[#4A4A46]">Encomenda cancelada</span>
                            ) : order.remainingAmount > 0 ? (
                              <>
                                Falta pagar:{' '}
                                {order.remainingAmount.toLocaleString('pt-AO')} Kz
                              </>
                            ) : (
                              <span className="text-[#15803D]">
                                Pagamento completo
                              </span>
                            )}
                          </p>

                          {order.remainingAmount > 0 && !isCancelled && (
                            <button
                              type="button"
                              onClick={() => openPaymentModal(order)}
                              className="min-h-[38px] inline-flex items-center gap-1.5 text-sm font-medium text-[#15803D] hover:underline"
                            >
                              <Banknote className="w-4 h-4" />
                              <span>Registar pagamento</span>
                            </button>
                          )}
                        </div>

                        <div className="text-sm text-[#4A4A46] flex flex-wrap gap-x-3 gap-y-1 tabular-nums">
                          <span>
                            Produtos: {order.subtotal.toLocaleString('pt-AO')} Kz
                          </span>
                          <span>·</span>
                          <span>
                            Entrega: {order.deliveryFee.toLocaleString('pt-AO')} Kz
                          </span>
                          {otherValues > 0 && (
                            <>
                              <span>·</span>
                              <span>
                                Outros valores: {otherValues.toLocaleString('pt-AO')} Kz
                              </span>
                            </>
                          )}
                          <span>·</span>
                          <span className="font-medium text-[#1A1A1A]">
                            Total: {order.total.toLocaleString('pt-AO')} Kz
                          </span>
                        </div>

                        <p className="text-sm tabular-nums text-[#4A4A46]">
                          Já pago:{' '}
                          <span className="font-medium text-[#15803D]">
                            {order.paidAmount.toLocaleString('pt-AO')} Kz
                          </span>{' '}
                          <span className={payMeta.badge}>({payMeta.label})</span>
                        </p>

                        {order.payments && order.payments.length > 0 && (
                          <div className="pt-1">
                            <button
                              type="button"
                              onClick={() => toggleOrderPayments(order.id)}
                              className="min-h-[36px] inline-flex items-center gap-1 text-sm font-medium text-[#1A1A1A] hover:text-[#15803D] transition-colors"
                            >
                              {isPaymentsOpen ? (
                                <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ChevronRight className="w-4 h-4" />
                              )}
                              <span>
                                {isPaymentsOpen ? 'Ocultar' : 'Ver'} pagamentos (
                                {order.payments.length})
                              </span>
                            </button>

                            {isPaymentsOpen && (
                              <ul className="mt-2 space-y-1.5 pl-5 border-l border-[#E5E5E0]">
                                {order.payments.map((pay) => (
                                  <li
                                    key={pay.id}
                                    className="flex items-center justify-between gap-2 text-sm py-1"
                                  >
                                    <div className="min-w-0 text-[#4A4A46]">
                                      <span className="tabular-nums">
                                        {formatPaymentDateTime(pay.createdAt)}
                                      </span>
                                      {' · '}
                                      <span>
                                        {PAYMENT_METHOD_LABELS[pay.method] ||
                                          pay.method}
                                      </span>
                                      {' · '}
                                      <span className="font-medium text-[#15803D] tabular-nums">
                                        {pay.amount.toLocaleString('pt-AO')} Kz
                                      </span>
                                      {pay.note && (
                                        <span className="text-[#4A4A46]">
                                          {' '}
                                          ({pay.note})
                                        </span>
                                      )}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void handleDeletePayment(order.id, pay.id)
                                      }
                                      className="p-1.5 text-[#4A4A46] hover:text-[#C81E1E] shrink-0"
                                      title="Remover pagamento"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        )}
                      </div>

                      {/* 4. Customer, phone & location */}
                      <div className="px-4 py-3.5 sm:px-5 space-y-1 text-sm">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-medium text-[#1A1A1A]">
                            {order.customer.customerName}
                          </span>
                          <span className="text-[#4A4A46]">·</span>
                          <a
                            href={`https://wa.me/${order.customer.phone.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#1A1A1A] hover:underline font-medium"
                          >
                            <Phone className="w-3.5 h-3.5 text-[#4A4A46]" />
                            <span>{order.customer.phone} (WhatsApp)</span>
                          </a>
                        </div>
                        <p className="text-[#4A4A46] flex items-start gap-1.5">
                          {order.customer.orderType === 'delivery' ? (
                            <>
                              <Truck className="w-4 h-4 shrink-0 mt-0.5" />
                              <span>
                                Entrega em{' '}
                                {[
                                  order.customer.deliveryNeighborhood,
                                  order.customer.deliveryAddress,
                                ]
                                  .filter(Boolean)
                                  .join(', ')}
                              </span>
                            </>
                          ) : (
                            <>
                              <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                              <span>Levantamento na loja</span>
                            </>
                          )}
                        </p>
                      </div>

                      {/* Actions bar */}
                      <div className="px-4 py-3 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          {nextAction && (
                            <button
                              type="button"
                              onClick={() => {
                                if (nextAction.type === 'payment') {
                                  openPaymentModal(order);
                                } else {
                                  void handleUpdateOrderStatus(
                                    order.id,
                                    nextAction.status
                                  );
                                }
                              }}
                              className="min-h-[44px] px-4 py-2 rounded-lg bg-[#B00036] hover:bg-[#92002D] text-white text-sm font-medium transition-colors"
                            >
                              {nextAction.label}
                            </button>
                          )}

                          <div className="relative">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (openStatusMenuOrderId === order.id) {
                                  setOpenStatusMenuOrderId(null);
                                  return;
                                }
                                const rect = e.currentTarget.getBoundingClientRect();
                                const spaceBelow = window.innerHeight - rect.bottom;
                                const spaceAbove = rect.top;
                                const estimatedMenuHeight = 240;
                                setOpenStatusMenuUpwards(
                                  spaceBelow < estimatedMenuHeight && spaceAbove > spaceBelow
                                );
                                setOpenStatusMenuOrderId(order.id);
                              }}
                              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5E5E0] bg-white hover:bg-[#F7F7F5] text-sm font-medium text-[#1A1A1A] transition-colors"
                            >
                              <span>Mais estados</span>
                              <ChevronDown
                                className={`w-4 h-4 transition-transform ${
                                  isMenuOpen && openStatusMenuUpwards ? 'rotate-180' : ''
                                }`}
                              />
                            </button>

                            {isMenuOpen && (
                              <div
                                onClick={(e) => e.stopPropagation()}
                                className={`absolute left-0 sm:left-auto w-60 bg-white border border-[#E5E5E0] rounded-lg py-1 z-20 ${
                                  openStatusMenuUpwards
                                    ? 'bottom-full mb-1'
                                    : 'top-full mt-1'
                                }`}
                              >
                                {otherStatuses.map(([st, label]) => (
                                  <button
                                    key={st}
                                    type="button"
                                    onClick={() => {
                                      setOpenStatusMenuOrderId(null);
                                      void handleUpdateOrderStatus(order.id, st);
                                    }}
                                    className="w-full text-left px-3.5 py-2.5 text-sm text-[#1A1A1A] hover:bg-[#F7F7F5] transition-colors"
                                  >
                                    {label}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {!isCancelled && (
                          <button
                            type="button"
                            onClick={() => handleCancelOrder(order)}
                            className="min-h-[44px] px-3 py-2 text-sm font-medium text-[#C81E1E] hover:bg-[#FDF2F2] rounded-lg transition-colors self-start sm:self-auto"
                          >
                            Cancelar
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CATALOG */}
        {activeTab === 'catalog' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center justify-between">
              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={catFilter}
                  onChange={(e) => setCatFilter(e.target.value)}
                  className="text-xs p-2.5 bg-white border border-stone-200 rounded-xl font-semibold outline-hidden"
                >
                  <option value="todos">Todas as Categorias</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>

                <div className="relative flex-1 sm:flex-initial">
                  <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Buscar produto..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    className="text-xs pl-8 pr-3 py-2.5 bg-white border border-stone-200 rounded-xl outline-hidden w-full sm:w-56"
                  />
                </div>
              </div>

              <button
                onClick={openNewProductModal}
                className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-700 hover:to-rose-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-all active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Novo Produto</span>
              </button>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center">
                <Package className="w-10 h-10 text-stone-300 mx-auto mb-2" />
                <h3 className="font-display font-bold text-stone-800">Nenhum produto encontrado</h3>
                <p className="text-xs text-stone-500 mt-1">
                  Clique em &ldquo;Novo Produto&rdquo; para cadastrar o primeiro item.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {filteredProducts.map((product) => {
                  const inactive = product.isActive === false;
                  const catName =
                    categories.find((c) => c.id === product.category)?.name || product.category;
                  return (
                    <div
                      key={product.id}
                      className={`bg-white rounded-2xl border p-3.5 shadow-xs flex gap-3 transition-all ${
                        inactive
                          ? 'border-stone-200 opacity-65'
                          : 'border-stone-200 hover:border-amber-300'
                      }`}
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-20 h-20 rounded-xl object-cover bg-stone-100 shrink-0"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-display font-bold text-xs sm:text-sm text-stone-900 line-clamp-1">
                              {product.name}
                            </h3>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                                inactive
                                  ? 'bg-stone-200 text-stone-600'
                                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              }`}
                            >
                              {inactive ? 'Oculto' : 'Ativo'}
                            </span>
                          </div>
                          <p className="text-[11px] text-stone-500 mt-0.5 truncate">
                            {catName} • {product.portion}
                          </p>
                          <p className="font-extrabold text-sm text-amber-800 mt-1">
                            {product.price.toLocaleString('pt-AO')} {product.currency}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 mt-2">
                          <button
                            onClick={() => openEditProductModal(product)}
                            className="flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-[11px] font-bold transition-colors"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Editar</span>
                          </button>
                          <button
                            onClick={() => void handleToggleProductActive(product)}
                            className={`flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                              inactive
                                ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                                : 'bg-rose-50 hover:bg-rose-100 text-rose-700'
                            }`}
                            title={inactive ? 'Ativar na loja' : 'Ocultar da loja'}
                          >
                            <Power className="w-3 h-3" />
                            <span>{inactive ? 'Ativar' : 'Ocultar'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <h2 className="font-display font-bold text-lg text-stone-900">
                  Categorias do Cardápio
                </h2>
                <p className="text-xs text-stone-500">
                  Crie, edite e organize a ordem em que as categorias aparecem na loja.
                </p>
              </div>
              <button
                onClick={openNewCategoryModal}
                className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-700 hover:to-rose-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-all active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Nova Categoria</span>
              </button>
            </div>

            {categories.length === 0 ? (
              <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center">
                <Tags className="w-10 h-10 text-stone-300 mx-auto mb-2" />
                <h3 className="font-display font-bold text-stone-800">Nenhuma categoria cadastrada</h3>
                <p className="text-xs text-stone-500 mt-1">
                  Clique em &ldquo;Nova Categoria&rdquo; para começar.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {categories.map((cat) => {
                  const Icon = iconMap[cat.icon as keyof typeof iconMap] || Sparkles;
                  return (
                    <div
                      key={cat.id}
                      className="bg-white rounded-2xl border border-stone-200 hover:border-amber-300 p-4 shadow-xs flex flex-col justify-between gap-3 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display font-bold text-sm text-stone-900 truncate">
                            {cat.name}
                          </h3>
                          <p className="text-[11px] text-stone-500">
                            {cat.productCount} {cat.productCount === 1 ? 'produto ativo' : 'produtos ativos'} • Ordem #{cat.sortOrder ?? 0}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-stone-100">
                        <button
                          onClick={() => openEditCategoryModal(cat)}
                          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </button>
                        <button
                          onClick={() => void handleDeleteCategory(cat)}
                          className="flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-colors"
                          title="Eliminar categoria"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Eliminar</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: DELIVERY ZONES */}
        {activeTab === 'zones' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <h2 className="font-display font-bold text-lg text-stone-900">
                  Zonas & Taxas de Entrega
                </h2>
                <p className="text-xs text-stone-500">
                  Defina os bairros atendidos, o valor da entrega (Kz) e o tempo médio estimado.
                </p>
              </div>
              <button
                onClick={() => {
                  setEditingZone(null);
                  setZoneForm({ name: '', fee: '', estimatedMinutes: '45', isActive: true });
                  setZoneFormError('');
                  setIsZoneModalOpen(true);
                }}
                className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-700 hover:to-rose-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-all active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Nova Zona</span>
              </button>
            </div>

            {deliveryZones.length === 0 ? (
              <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center">
                <MapPin className="w-10 h-10 text-stone-300 mx-auto mb-2" />
                <h3 className="font-display font-bold text-stone-800">Nenhuma zona cadastrada</h3>
                <p className="text-xs text-stone-500 mt-1">
                  Clique em &ldquo;Nova Zona&rdquo; para adicionar um bairro de entrega.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {deliveryZones.map((zone) => (
                  <div
                    key={zone.id}
                    className={`bg-white rounded-2xl border p-4 shadow-xs flex flex-col justify-between gap-3 transition-all ${
                      zone.isActive ? 'border-stone-200 hover:border-amber-300' : 'border-stone-200 opacity-65'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                          <MapPin className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-display font-bold text-sm text-stone-900 truncate">
                            {zone.name}
                          </h3>
                          <p className="text-xs font-extrabold text-amber-800">
                            {zone.fee.toLocaleString('pt-AO')} Kz
                            <span className="font-normal text-stone-500"> • ~{zone.estimatedMinutes} min</span>
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                          zone.isActive
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-stone-200 text-stone-600'
                        }`}
                      >
                        {zone.isActive ? 'Ativa' : 'Oculta'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-stone-100">
                      <button
                        onClick={() => {
                          setEditingZone(zone);
                          setZoneForm({
                            name: zone.name,
                            fee: String(zone.fee),
                            estimatedMinutes: String(zone.estimatedMinutes),
                            isActive: zone.isActive,
                          });
                          setZoneFormError('');
                          setIsZoneModalOpen(true);
                        }}
                        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Editar</span>
                      </button>
                      <button
                        onClick={async () => {
                          if (!window.confirm(`Eliminar a zona "${zone.name}"?`)) return;
                          const res = await fetch(`/api/delivery-zones/${zone.id}`, { method: 'DELETE' });
                          const data = await res.json();
                          if (!res.ok) {
                            showToast(data.error || 'Erro ao eliminar zona.', true);
                            return;
                          }
                          setDeliveryZones((prev) => prev.filter((z) => z.id !== zone.id));
                          showToast('Zona eliminada com sucesso!');
                        }}
                        className="flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Eliminar</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: PROMO BANNERS */}
        {activeTab === 'banners' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <h2 className="font-display font-bold text-lg text-stone-900">
                  Banners Promocionais Próprios
                </h2>
                <p className="text-xs text-stone-500">
                  Destaque combos da semana, datas especiais, aviso de agenda aberta ou parcerias locais.
                </p>
              </div>
              <button
                onClick={() => {
                  setEditingBanner(null);
                  setBannerForm({
                    title: '',
                    subtitle: '',
                    badge: '',
                    type: 'combo',
                    image: '',
                    ctaMode: 'whatsapp',
                    ctaLabel: 'Encomendar no WhatsApp',
                    ctaUrl: '',
                    theme: 'amber',
                    sortOrder: String(banners.length + 1),
                    isActive: true,
                    startsAt: '',
                    endsAt: '',
                  });
                  setBannerFormError('');
                  setIsBannerModalOpen(true);
                }}
                className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-700 hover:to-rose-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-all active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Novo Banner</span>
              </button>
            </div>

            {banners.length === 0 ? (
              <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center">
                <Megaphone className="w-10 h-10 text-stone-300 mx-auto mb-2" />
                <h3 className="font-display font-bold text-stone-800">Nenhum banner criado</h3>
                <p className="text-xs text-stone-500 mt-1">
                  Crie o primeiro banner (ex.: Combo da Semana ou Agenda Aberta).
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {banners.map((banner) => {
                  const TypeIcon =
                    banner.type === 'data_especial'
                      ? CalendarHeart
                      : banner.type === 'agenda'
                      ? Clock
                      : banner.type === 'parceria'
                      ? Handshake
                      : Sparkles;
                  const typeLabel =
                    banner.type === 'data_especial'
                      ? 'Data Especial'
                      : banner.type === 'agenda'
                      ? 'Agenda Aberta'
                      : banner.type === 'parceria'
                      ? 'Parceria Local'
                      : 'Combo da Semana';

                  return (
                    <div
                      key={banner.id}
                      className={`bg-white rounded-2xl border p-4 shadow-xs flex flex-col justify-between gap-3 transition-all ${
                        banner.isActive ? 'border-stone-200 hover:border-amber-300' : 'border-stone-200 opacity-65'
                      }`}
                    >
                      <div className="space-y-2">
                        {banner.image && (
                          <img
                            src={banner.image}
                            alt={banner.title}
                            className="w-full h-24 object-cover rounded-xl bg-stone-100"
                          />
                        )}
                        <div className="flex items-start justify-between gap-2">
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                            <TypeIcon className="w-3 h-3" />
                            {banner.badge || typeLabel}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                              banner.isActive
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-stone-200 text-stone-600'
                            }`}
                          >
                            {banner.isActive ? 'Ativo' : 'Oculto'}
                          </span>
                        </div>
                        <h3 className="font-display font-bold text-sm text-stone-900 line-clamp-2">
                          {banner.title}
                        </h3>
                        {banner.subtitle && (
                          <p className="text-xs text-stone-500 line-clamp-2">{banner.subtitle}</p>
                        )}
                        <p className="text-[10px] text-stone-400">
                          Ordem #{banner.sortOrder}
                          {banner.startsAt ? ` • De ${banner.startsAt.slice(0, 10)}` : ''}
                          {banner.endsAt ? ` até ${banner.endsAt.slice(0, 10)}` : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-stone-100">
                        <button
                          onClick={() => {
                            setEditingBanner(banner);
                            const existingUrl = banner.ctaUrl || '';
                            const inferredMode = !existingUrl
                              ? 'none'
                              : existingUrl.startsWith('https://wa.me/')
                              ? 'whatsapp'
                              : 'custom';
                            setBannerForm({
                              title: banner.title,
                              subtitle: banner.subtitle || '',
                              badge: banner.badge || '',
                              type: banner.type,
                              image: banner.image || '',
                              ctaMode: inferredMode,
                              ctaLabel: banner.ctaLabel || (inferredMode === 'whatsapp' ? 'Encomendar no WhatsApp' : ''),
                              ctaUrl: existingUrl,
                              theme: banner.theme,
                              sortOrder: String(banner.sortOrder ?? 0),
                              isActive: banner.isActive,
                              startsAt: banner.startsAt ? banner.startsAt.slice(0, 10) : '',
                              endsAt: banner.endsAt ? banner.endsAt.slice(0, 10) : '',
                            });
                            setBannerFormError('');
                            setIsBannerModalOpen(true);
                          }}
                          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </button>
                        <button
                          onClick={async () => {
                            const res = await fetch(`/api/banners/${banner.id}`, {
                              method: 'PATCH',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ isActive: !banner.isActive }),
                            });
                            const data = await res.json();
                            if (!res.ok) {
                              showToast(data.error || 'Erro ao atualizar banner.', true);
                              return;
                            }
                            setBanners((prev) =>
                              prev.map((b) => (b.id === banner.id ? data.banner : b))
                            );
                            showToast(data.banner.isActive ? 'Banner ativado!' : 'Banner ocultado!');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold transition-colors"
                          title={banner.isActive ? 'Ocultar' : 'Ativar'}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={async () => {
                            if (!window.confirm(`Eliminar o banner "${banner.title}"?`)) return;
                            const res = await fetch(`/api/banners/${banner.id}`, { method: 'DELETE' });
                            const data = await res.json();
                            if (!res.ok) {
                              showToast(data.error || 'Erro ao eliminar banner.', true);
                              return;
                            }
                            setBanners((prev) => prev.filter((b) => b.id !== banner.id));
                            showToast('Banner eliminado com sucesso!');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-colors"
                          title="Eliminar banner"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Product Create / Edit Modal */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl border border-stone-200 flex flex-col max-h-[92vh]">
            <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50 rounded-t-3xl">
              <h3 className="font-display font-bold text-lg text-stone-900">
                {editingProduct ? 'Editar Produto' : 'Novo Produto'}
              </h3>
              <button
                onClick={() => setIsProductModalOpen(false)}
                className="p-2 text-stone-400 hover:text-stone-700 rounded-full hover:bg-stone-200/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 text-xs">
              {productFormError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{productFormError}</span>
                </div>
              )}

              {/* Device Image Uploader */}
              <div>
                <label className="block font-bold text-stone-700 mb-1.5">
                  Foto do Produto (carregar do dispositivo) *
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileInputChange}
                  className="hidden"
                />

                {productForm.image ? (
                  <div className="relative rounded-2xl overflow-hidden border border-stone-200 bg-stone-100">
                    <img
                      src={productForm.image}
                      alt="Pré-visualização do produto"
                      className="w-full h-44 object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-stone-950/80 to-transparent flex items-center justify-end gap-2">
                      <button
                        type="button"
                        disabled={uploadingImage}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/95 hover:bg-white text-stone-900 font-bold text-xs shadow-sm transition-colors"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Trocar foto</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setProductForm((prev) => ({ ...prev, image: '' }))}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-sm transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingImage(true);
                    }}
                    onDragLeave={() => setIsDraggingImage(false)}
                    onDrop={handleImageDrop}
                    className={`w-full h-36 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${
                      isDraggingImage
                        ? 'border-amber-500 bg-amber-50'
                        : 'border-stone-300 bg-stone-50 hover:border-amber-400 hover:bg-amber-50/40'
                    }`}
                  >
                    {uploadingImage ? (
                      <>
                        <Loader2 className="w-7 h-7 text-amber-600 animate-spin" />
                        <span className="font-bold text-stone-700">A carregar imagem...</span>
                      </>
                    ) : (
                      <>
                        <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center">
                          <ImageIcon className="w-5 h-5" />
                        </div>
                        <div className="text-center px-4">
                          <p className="font-bold text-stone-800">
                            Toque para escolher uma foto ou arraste aqui
                          </p>
                          <p className="text-[11px] text-stone-500 mt-0.5">
                            JPG, PNG, WEBP ou GIF • Máximo 5 MB
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Nome do Produto *</label>
                <input
                  type="text"
                  required
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="w-full p-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl outline-hidden focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Categoria *</label>
                  <select
                    value={productForm.categoryId}
                    onChange={(e) =>
                      setProductForm({ ...productForm, categoryId: e.target.value as CategoryId })
                    }
                    className="w-full p-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl outline-hidden"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Preço (Kz) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    className="w-full p-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">
                  1.ª Prestação por unidade (Kz)
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="Vazio = 50% do preço automático"
                  value={productForm.initialDeposit}
                  onChange={(e) =>
                    setProductForm({ ...productForm, initialDeposit: e.target.value })
                  }
                  className="w-full p-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl outline-hidden focus:border-emerald-500"
                />
                <p className="text-[11px] text-stone-500 mt-1">
                  Se o cliente escolher 3 unidades, as prestações são somadas automaticamente (3 × valor).
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Porção *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Pote 250ml"
                    value={productForm.portion}
                    onChange={(e) => setProductForm({ ...productForm, portion: e.target.value })}
                    className="w-full p-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Selo / Destaque</label>
                  <input
                    type="text"
                    placeholder="Ex: Mais Vendido"
                    value={productForm.badge}
                    onChange={(e) => setProductForm({ ...productForm, badge: e.target.value })}
                    className="w-full p-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Descrição *</label>
                <textarea
                  rows={2}
                  required
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full p-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Ingredientes</label>
                <input
                  type="text"
                  value={productForm.ingredients}
                  onChange={(e) => setProductForm({ ...productForm, ingredients: e.target.value })}
                  className="w-full p-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <label className="flex items-center gap-2 p-2.5 bg-stone-50 rounded-xl border border-stone-200 cursor-pointer font-semibold">
                  <input
                    type="checkbox"
                    checked={productForm.isReadyDelivery}
                    onChange={(e) =>
                      setProductForm({ ...productForm, isReadyDelivery: e.target.checked })
                    }
                  />
                  <span>Pronta Entrega</span>
                </label>

                <label className="flex items-center gap-2 p-2.5 bg-stone-50 rounded-xl border border-stone-200 cursor-pointer font-semibold">
                  <input
                    type="checkbox"
                    checked={productForm.isActive}
                    onChange={(e) =>
                      setProductForm({ ...productForm, isActive: e.target.checked })
                    }
                  />
                  <span>Visível na Loja</span>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {!productForm.isReadyDelivery && (
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Antecedência (horas)</label>
                    <input
                      type="number"
                      min="1"
                      value={productForm.leadTimeHours}
                      onChange={(e) =>
                        setProductForm({ ...productForm, leadTimeHours: e.target.value })
                      }
                      className="w-full p-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl outline-hidden"
                    />
                  </div>
                )}
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Stock (vazio = ilimitado)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Opcional"
                    value={productForm.stockQuantity}
                    onChange={(e) =>
                      setProductForm({ ...productForm, stockQuantity: e.target.value })
                    }
                    className="w-full p-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl outline-hidden"
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingProduct || uploadingImage}
                  className="flex-1 bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-700 hover:to-rose-700 text-white font-bold py-3 px-4 rounded-xl text-sm disabled:opacity-50"
                >
                  {savingProduct
                    ? 'A guardar...'
                    : editingProduct
                    ? 'Guardar Alterações'
                    : 'Criar Produto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Create / Edit Modal */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl border border-stone-200 flex flex-col">
            <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50 rounded-t-3xl">
              <h3 className="font-display font-bold text-lg text-stone-900">
                {editingCategory ? 'Editar Categoria' : 'Nova Categoria'}
              </h3>
              <button
                onClick={() => setIsCategoryModalOpen(false)}
                className="p-2 text-stone-400 hover:text-stone-700 rounded-full hover:bg-stone-200/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="p-4 sm:p-5 space-y-4 text-xs">
              {categoryFormError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{categoryFormError}</span>
                </div>
              )}

              <div>
                <label className="block font-bold text-stone-700 mb-1">Nome da Categoria *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Tortas Geladas"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  className="w-full p-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl outline-hidden focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1.5">Ícone</label>
                <div className="grid grid-cols-3 gap-2">
                  {ICON_OPTIONS.map(({ id, label, Icon }) => {
                    const selected = categoryForm.icon === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setCategoryForm({ ...categoryForm, icon: id })}
                        className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border font-semibold transition-all ${
                          selected
                            ? 'bg-amber-50 border-amber-500 text-amber-900 ring-1 ring-amber-500'
                            : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-[11px]">{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Ordem de Exibição</label>
                <input
                  type="number"
                  min="0"
                  value={categoryForm.sortOrder}
                  onChange={(e) => setCategoryForm({ ...categoryForm, sortOrder: e.target.value })}
                  className="w-full p-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl outline-hidden"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-4 py-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingCategory}
                  className="flex-1 bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-700 hover:to-rose-700 text-white font-bold py-3 px-4 rounded-xl text-sm disabled:opacity-50"
                >
                  {savingCategory
                    ? 'A guardar...'
                    : editingCategory
                    ? 'Guardar Alterações'
                    : 'Criar Categoria'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Installment / Payment Modal */}
      {paymentModalOrder && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl border border-stone-200 flex flex-col">
            <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50 rounded-t-3xl">
              <div className="flex items-center gap-2">
                <Wallet className="w-5 h-5 text-emerald-600" />
                <div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-stone-900">
                    {paymentModalOrder.paidAmount === 0
                      ? 'Confirmar 1.ª Prestação'
                      : 'Registar Pagamento'}
                  </h3>
                  <p className="text-[11px] text-stone-500 font-mono">
                    {paymentModalOrder.code} • Saldo:{' '}
                    {paymentModalOrder.remainingAmount.toLocaleString('pt-AO')} Kz
                  </p>
                </div>
              </div>
              <button
                onClick={() => setPaymentModalOrder(null)}
                className="p-2 text-stone-400 hover:text-stone-700 rounded-full hover:bg-stone-200/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="p-4 sm:p-5 space-y-4 text-xs">
              {paymentModalOrder.paidAmount === 0 && (
                <div className="p-3 bg-purple-50 border border-purple-200 text-purple-900 rounded-xl leading-relaxed">
                  Assim que confirmar esta primeira prestação, o estado da encomenda muda{' '}
                  <strong>automaticamente para Em Produção</strong>.
                </div>
              )}

              {paymentFormError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{paymentFormError}</span>
                </div>
              )}

              <div>
                <label className="block font-bold text-stone-700 mb-1">
                  Valor Recebido (Kz) *
                </label>
                <input
                  type="number"
                  min="1"
                  max={paymentModalOrder.remainingAmount}
                  required
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  className="w-full p-2.5 text-sm font-bold bg-stone-50 border border-stone-200 rounded-xl outline-hidden focus:border-emerald-500"
                />
                <div className="flex gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() =>
                      setPaymentAmount(
                        String(
                          Math.min(
                            paymentModalOrder.initialDeposit,
                            paymentModalOrder.remainingAmount
                          )
                        )
                      )
                    }
                    className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-bold"
                  >
                    1.ª Prestação ({paymentModalOrder.initialDeposit.toLocaleString('pt-AO')} Kz)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentAmount(String(paymentModalOrder.remainingAmount))}
                    className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-bold"
                  >
                    Liquidar tudo ({paymentModalOrder.remainingAmount.toLocaleString('pt-AO')} Kz)
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Método de Pagamento</label>
                <select
                  value={paymentMethodInput}
                  onChange={(e) => setPaymentMethodInput(e.target.value as PaymentMethod)}
                  className="w-full p-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl outline-hidden"
                >
                  <option value="multicaixa_express">Multicaixa Express</option>
                  <option value="transferencia">Transferência / IBAN</option>
                  <option value="dinheiro_entrega">Dinheiro</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Observação (opcional)</label>
                <input
                  type="text"
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  placeholder="Ex: Comprovativo recebido no WhatsApp"
                  className="w-full p-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl outline-hidden"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentModalOrder(null)}
                  className="px-4 py-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingPayment}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl text-sm disabled:opacity-50"
                >
                  {savingPayment ? 'A guardar...' : 'Confirmar Pagamento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delivery Zone Create / Edit Modal */}
      {isZoneModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl border border-stone-200 flex flex-col">
            <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50 rounded-t-3xl">
              <h3 className="font-display font-bold text-lg text-stone-900">
                {editingZone ? 'Editar Zona de Entrega' : 'Nova Zona de Entrega'}
              </h3>
              <button
                onClick={() => setIsZoneModalOpen(false)}
                className="p-2 text-stone-400 hover:text-stone-700 rounded-full hover:bg-stone-200/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setZoneFormError('');
                const parsedFee = Number(zoneForm.fee);
                const parsedMinutes = Number(zoneForm.estimatedMinutes);
                if (!Number.isInteger(parsedFee) || parsedFee < 0) {
                  setZoneFormError('A taxa deve ser um número inteiro válido (Kz).');
                  return;
                }
                if (!Number.isInteger(parsedMinutes) || parsedMinutes < 5) {
                  setZoneFormError('O tempo estimado deve ser no mínimo 5 minutos.');
                  return;
                }
                setSavingZone(true);
                try {
                  const url = editingZone
                    ? `/api/delivery-zones/${editingZone.id}`
                    : '/api/delivery-zones';
                  const method = editingZone ? 'PATCH' : 'POST';
                  const res = await fetch(url, {
                    method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      name: zoneForm.name.trim(),
                      fee: parsedFee,
                      estimatedMinutes: parsedMinutes,
                      isActive: zoneForm.isActive,
                    }),
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    setZoneFormError(data.error || 'Erro ao guardar zona.');
                    return;
                  }
                  setIsZoneModalOpen(false);
                  showToast(editingZone ? 'Zona atualizada!' : 'Nova zona adicionada!');
                  await loadAdminData();
                } catch {
                  setZoneFormError('Erro ao comunicar com o servidor.');
                } finally {
                  setSavingZone(false);
                }
              }}
              className="p-4 sm:p-5 space-y-4 text-xs"
            >
              {zoneFormError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{zoneFormError}</span>
                </div>
              )}

              <div>
                <label className="block font-bold text-stone-700 mb-1">Nome do Bairro / Zona *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Benfica"
                  value={zoneForm.name}
                  onChange={(e) => setZoneForm({ ...zoneForm, name: e.target.value })}
                  className="w-full p-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl outline-hidden focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Taxa (Kz) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={zoneForm.fee}
                    onChange={(e) => setZoneForm({ ...zoneForm, fee: e.target.value })}
                    className="w-full p-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Tempo (min) *</label>
                  <input
                    type="number"
                    min="5"
                    required
                    value={zoneForm.estimatedMinutes}
                    onChange={(e) => setZoneForm({ ...zoneForm, estimatedMinutes: e.target.value })}
                    className="w-full p-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl outline-hidden"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 p-2.5 bg-stone-50 rounded-xl border border-stone-200 cursor-pointer font-semibold">
                <input
                  type="checkbox"
                  checked={zoneForm.isActive}
                  onChange={(e) => setZoneForm({ ...zoneForm, isActive: e.target.checked })}
                />
                <span>Zona ativa no checkout</span>
              </label>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsZoneModalOpen(false)}
                  className="px-4 py-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingZone}
                  className="flex-1 bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-700 hover:to-rose-700 text-white font-bold py-3 px-4 rounded-xl text-sm disabled:opacity-50"
                >
                  {savingZone ? 'A guardar...' : editingZone ? 'Guardar Alterações' : 'Criar Zona'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Promo Banner Create / Edit Modal */}
      {isBannerModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl border border-stone-200 flex flex-col max-h-[92vh]">
            <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50 rounded-t-3xl">
              <h3 className="font-display font-bold text-lg text-stone-900">
                {editingBanner ? 'Editar Banner Promocional' : 'Novo Banner Promocional'}
              </h3>
              <button
                onClick={() => setIsBannerModalOpen(false)}
                className="p-2 text-stone-400 hover:text-stone-700 rounded-full hover:bg-stone-200/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setBannerFormError('');
                setSavingBanner(true);
                try {
                  const url = editingBanner
                    ? `/api/banners/${editingBanner.id}`
                    : '/api/banners';
                  const method = editingBanner ? 'PATCH' : 'POST';

                  const waNumber =
                    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, '') ||
                    '244956608576';
                  const resolvedCtaUrl =
                    bannerForm.ctaMode === 'none'
                      ? null
                      : bannerForm.ctaMode === 'whatsapp'
                      ? `https://wa.me/${waNumber}?text=${encodeURIComponent(
                          `Olá! Vi o destaque "${bannerForm.title.trim()}" no Mundo dos Doces E&A e gostaria de saber mais.`
                        )}`
                      : bannerForm.ctaUrl.trim() || null;
                  const resolvedCtaLabel =
                    bannerForm.ctaMode === 'none'
                      ? null
                      : bannerForm.ctaLabel.trim() ||
                        (bannerForm.ctaMode === 'whatsapp' ? 'Encomendar no WhatsApp' : 'Ver mais');

                  const res = await fetch(url, {
                    method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      title: bannerForm.title.trim(),
                      subtitle: bannerForm.subtitle.trim() || null,
                      badge: bannerForm.badge.trim() || null,
                      type: bannerForm.type,
                      image: bannerForm.image.trim() || null,
                      ctaLabel: resolvedCtaUrl ? resolvedCtaLabel : null,
                      ctaUrl: resolvedCtaUrl,
                      theme: bannerForm.theme,
                      sortOrder: Math.max(0, Number(bannerForm.sortOrder) || 0),
                      isActive: bannerForm.isActive,
                      startsAt: bannerForm.startsAt || null,
                      endsAt: bannerForm.endsAt
                        ? `${bannerForm.endsAt}T23:59:59.999Z`
                        : null,
                    }),
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    setBannerFormError(data.error || 'Erro ao guardar banner.');
                    return;
                  }
                  setIsBannerModalOpen(false);
                  showToast(editingBanner ? 'Banner atualizado!' : 'Banner criado com sucesso!');
                  await loadAdminData();
                } catch {
                  setBannerFormError('Erro ao comunicar com o servidor.');
                } finally {
                  setSavingBanner(false);
                }
              }}
              className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 text-xs"
            >
              {bannerFormError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{bannerFormError}</span>
                </div>
              )}

              <div>
                <label className="block font-bold text-stone-700 mb-1">Tipo *</label>
                <select
                  value={bannerForm.type}
                  onChange={(e) => {
                    const nextType = e.target.value as BannerType;
                    const defaultTheme: BannerTheme =
                      nextType === 'data_especial'
                        ? 'rose'
                        : nextType === 'agenda'
                        ? 'emerald'
                        : nextType === 'parceria'
                        ? 'stone'
                        : 'amber';
                    setBannerForm({ ...bannerForm, type: nextType, theme: defaultTheme });
                  }}
                  className="w-full p-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl outline-hidden"
                >
                  <option value="combo">Combo da Semana</option>
                  <option value="data_especial">Data Especial</option>
                  <option value="agenda">Agenda Aberta</option>
                  <option value="parceria">Parceria Local</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Título *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Combo Bolo Gelado + 50 Salgados"
                  value={bannerForm.title}
                  onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
                  className="w-full p-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl outline-hidden focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Descrição (opcional)</label>
                <textarea
                  rows={2}
                  placeholder="Ex: Desconto especial para encomendas até sexta-feira!"
                  value={bannerForm.subtitle}
                  onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })}
                  className="w-full p-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">
                  Foto de Fundo (opcional)
                </label>
                <input
                  ref={bannerFileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (!file) return;
                    setBannerFormError('');
                    setUploadingBannerImage(true);
                    try {
                      const fd = new FormData();
                      fd.append('file', file);
                      const res = await fetch('/api/uploads', { method: 'POST', body: fd });
                      const data = await res.json();
                      if (!res.ok) {
                        setBannerFormError(data.error || 'Erro ao carregar imagem.');
                        return;
                      }
                      setBannerForm((prev) => ({ ...prev, image: data.url }));
                    } catch {
                      setBannerFormError('Falha ao enviar a imagem.');
                    } finally {
                      setUploadingBannerImage(false);
                    }
                  }}
                />
                {bannerForm.image ? (
                  <div className="relative rounded-xl overflow-hidden border border-stone-200 bg-stone-100">
                    <img
                      src={bannerForm.image}
                      alt="Pré-visualização do banner"
                      className="w-full h-28 object-cover"
                    />
                    <div className="absolute right-2 bottom-2 flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => bannerFileInputRef.current?.click()}
                        className="px-2.5 py-1 rounded-lg bg-white/95 text-stone-900 font-bold text-[11px]"
                      >
                        Trocar
                      </button>
                      <button
                        type="button"
                        onClick={() => setBannerForm((prev) => ({ ...prev, image: '' }))}
                        className="px-2 py-1 rounded-lg bg-rose-600 text-white font-bold text-[11px]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={uploadingBannerImage}
                    onClick={() => bannerFileInputRef.current?.click()}
                    className="w-full py-3 rounded-xl border-2 border-dashed border-stone-300 bg-stone-50 hover:border-amber-400 text-stone-700 font-bold flex items-center justify-center gap-2"
                  >
                    {uploadingBannerImage ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
                        <span>A carregar...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 text-amber-600" />
                        <span>Escolher foto do dispositivo</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">
                  Ao clicar no banner
                </label>
                <select
                  value={bannerForm.ctaMode}
                  onChange={(e) => {
                    const mode = e.target.value as 'none' | 'whatsapp' | 'custom';
                    setBannerForm((prev) => ({
                      ...prev,
                      ctaMode: mode,
                      ctaLabel:
                        mode === 'whatsapp'
                          ? prev.ctaLabel || 'Encomendar no WhatsApp'
                          : mode === 'none'
                          ? ''
                          : prev.ctaLabel,
                    }));
                  }}
                  className="w-full p-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl outline-hidden"
                >
                  <option value="whatsapp">Abrir WhatsApp da loja (automático)</option>
                  <option value="none">Apenas informativo (sem botão)</option>
                  <option value="custom">Abrir outro link</option>
                </select>

                {bannerForm.ctaMode === 'custom' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-2">
                    <input
                      type="text"
                      placeholder="Texto do botão (ex: Ver mais)"
                      value={bannerForm.ctaLabel}
                      onChange={(e) => setBannerForm({ ...bannerForm, ctaLabel: e.target.value })}
                      className="w-full p-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl outline-hidden"
                    />
                    <input
                      type="text"
                      placeholder="/pedido ou https://..."
                      value={bannerForm.ctaUrl}
                      onChange={(e) => setBannerForm({ ...bannerForm, ctaUrl: e.target.value })}
                      className="w-full p-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl outline-hidden"
                    />
                  </div>
                )}
              </div>

              <details className="rounded-xl border border-stone-200 bg-stone-50/70 p-3">
                <summary className="cursor-pointer font-bold text-stone-600 select-none">
                  Opções avançadas (cor, selo, ordem e datas)
                </summary>
                <div className="space-y-3 pt-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Cor / Tema</label>
                      <select
                        value={bannerForm.theme}
                        onChange={(e) =>
                          setBannerForm({ ...bannerForm, theme: e.target.value as BannerTheme })
                        }
                        className="w-full p-2 text-sm bg-white border border-stone-200 rounded-xl outline-hidden"
                      >
                        <option value="amber">Âmbar</option>
                        <option value="rose">Rosa</option>
                        <option value="emerald">Verde</option>
                        <option value="stone">Escuro</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Ordem</label>
                      <input
                        type="number"
                        min="0"
                        value={bannerForm.sortOrder}
                        onChange={(e) => setBannerForm({ ...bannerForm, sortOrder: e.target.value })}
                        className="w-full p-2 text-sm bg-white border border-stone-200 rounded-xl outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Selo personalizado</label>
                    <input
                      type="text"
                      placeholder="Ex: Vagas Limitadas"
                      value={bannerForm.badge}
                      onChange={(e) => setBannerForm({ ...bannerForm, badge: e.target.value })}
                      className="w-full p-2 text-sm bg-white border border-stone-200 rounded-xl outline-hidden"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Início</label>
                      <input
                        type="date"
                        value={bannerForm.startsAt}
                        onChange={(e) => setBannerForm({ ...bannerForm, startsAt: e.target.value })}
                        className="w-full p-2 text-sm bg-white border border-stone-200 rounded-xl outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Fim</label>
                      <input
                        type="date"
                        value={bannerForm.endsAt}
                        onChange={(e) => setBannerForm({ ...bannerForm, endsAt: e.target.value })}
                        className="w-full p-2 text-sm bg-white border border-stone-200 rounded-xl outline-hidden"
                      />
                    </div>
                  </div>
                </div>
              </details>

              <label className="flex items-center gap-2 p-2.5 bg-stone-50 rounded-xl border border-stone-200 cursor-pointer font-semibold">
                <input
                  type="checkbox"
                  checked={bannerForm.isActive}
                  onChange={(e) => setBannerForm({ ...bannerForm, isActive: e.target.checked })}
                />
                <span>Banner ativo na loja</span>
              </label>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsBannerModalOpen(false)}
                  className="px-4 py-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingBanner || uploadingBannerImage}
                  className="flex-1 bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-700 hover:to-rose-700 text-white font-bold py-3 px-4 rounded-xl text-sm disabled:opacity-50"
                >
                  {savingBanner
                    ? 'A guardar...'
                    : editingBanner
                    ? 'Guardar Alterações'
                    : 'Criar Banner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
