'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { CartProvider } from '@/context/CartContext';
import { Header } from '@/components/Header';
import { HeroBanner } from '@/components/HeroBanner';
import { CategoryFilter, CategoryItem } from '@/components/CategoryFilter';
import { ProductCard } from '@/components/ProductCard';
import { ProductModal } from '@/components/ProductModal';
import { CartDrawer } from '@/components/CartDrawer';
import { CheckoutModal } from '@/components/CheckoutModal';
import { OrderSuccessModal } from '@/components/OrderSuccessModal';
import { MobileCartBar } from '@/components/MobileCartBar';
import { CategoryId, Product, Order, PromoBanner } from '@/types';
import { buildWhatsAppUrl, STORE_CONFIG } from '@/lib/storeConfig';
import { RefreshCw, AlertCircle, ArrowRight } from 'lucide-react';

function MarketplaceApp() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('todos');
  const [readyOnly, setReadyOnly] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [banners, setBanners] = useState<PromoBanner[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string>('');
  const [activeProductModal, setActiveProductModal] = useState<Product | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);

  const loadCatalog = useCallback(async () => {
    setIsLoadingProducts(true);
    setLoadError('');
    try {
      const [productsRes, categoriesRes, bannersRes] = await Promise.all([
        fetch('/api/products', { cache: 'no-store' }),
        fetch('/api/categories', { cache: 'no-store' }),
        fetch('/api/banners', { cache: 'no-store' }),
      ]);

      if (!productsRes.ok || !categoriesRes.ok) {
        throw new Error('Falha ao carregar o cardápio do servidor.');
      }

      const [productsData, categoriesData] = await Promise.all([
        productsRes.json(),
        categoriesRes.json(),
      ]);

      setProducts(Array.isArray(productsData.products) ? productsData.products : []);
      setCategories(Array.isArray(categoriesData.categories) ? categoriesData.categories : []);

      if (bannersRes.ok) {
        const bannersData = await bannersRes.json();
        setBanners(Array.isArray(bannersData.banners) ? bannersData.banners : []);
      }
    } catch (err) {
      console.error('Failed to fetch catalog from API:', err);
      setLoadError('Não foi possível carregar o cardápio agora. Verifique a ligação e tente novamente.');
    } finally {
      setIsLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCategory = selectedCategory === 'todos' || p.category === selectedCategory;
      const matchesReady = readyOnly ? p.isReadyDelivery : true;
      const matchesSearch =
        searchTerm.trim() === '' ||
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.ingredients && p.ingredients.toLowerCase().includes(searchTerm.toLowerCase()));

      return matchesCategory && matchesReady && matchesSearch;
    });
  }, [products, selectedCategory, readyOnly, searchTerm]);

  const scrollToMenu = () => {
    const el = document.getElementById('cardapio');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const fallbackHeroImage = products[0]?.image;

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF6EE] text-[#2B1B14] pb-20 sm:pb-0">
      <Header searchTerm={searchTerm} onSearchChange={setSearchTerm} />

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full pb-16">
        {/* Editorial Hero (uses active promo banners from /admin) */}
        <HeroBanner
          banners={banners}
          onExploreMenu={scrollToMenu}
          fallbackImage={fallbackHeroImage}
        />

        {/* Printed-menu style category underline tabs */}
        <CategoryFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          readyOnly={readyOnly}
          onToggleReadyOnly={() => setReadyOnly((prev) => !prev)}
        />

        {/* Section title */}
        <div className="flex items-baseline justify-between mb-5 sm:mb-6 gap-3">
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-display font-medium text-xl sm:text-2xl text-[#2B1B14]">
              {selectedCategory === 'todos'
                ? 'Cardápio'
                : categories.find((c) => c.id === selectedCategory)?.name || 'Cardápio'}
            </h2>
            <span className="text-xs text-[#8C7A6E] tabular-nums">
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'opção' : 'opções'}
            </span>
          </div>

          {(searchTerm || readyOnly || selectedCategory !== 'todos') && (
            <button
              onClick={() => {
                setSelectedCategory('todos');
                setReadyOnly(false);
                setSearchTerm('');
              }}
              className="text-xs font-medium text-[#A84A28] hover:text-[#2B1B14] underline underline-offset-4"
            >
              Limpar filtros
            </button>
          )}
        </div>

        {/* Product Grid */}
        {isLoadingProducts ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3.5 gap-y-6 sm:gap-x-6 sm:gap-y-9">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="animate-pulse space-y-2.5">
                <div className="aspect-[4/3] bg-[#EFE5D7] rounded-lg" />
                <div className="h-4 bg-[#EFE5D7] rounded w-3/4" />
                <div className="h-3 bg-[#F2E9DC] rounded w-1/2" />
                <div className="h-4 bg-[#EFE5D7] rounded w-1/3" />
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div className="bg-white rounded-lg p-8 text-center border border-[#E4D7C5] max-w-md mx-auto my-10">
            <AlertCircle className="w-8 h-8 text-[#A84A28] mx-auto mb-3" />
            <h3 className="font-display font-medium text-[#2B1B14] text-lg">
              Não foi possível carregar o cardápio
            </h3>
            <p className="text-sm text-[#6B584C] mt-1">{loadError}</p>
            <button
              onClick={() => void loadCatalog()}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-[#A84A28] hover:bg-[#8C3B1E] text-[#FBF6EE] rounded-md text-xs font-semibold transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Tentar novamente</span>
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-[#F2E9DC] rounded-lg p-8 text-center border border-[#E4D7C5] max-w-md mx-auto my-10">
            <h3 className="font-display font-medium text-[#2B1B14] text-lg">
              Nada encontrado com esse filtro
            </h3>
            <p className="text-sm text-[#6B584C] mt-1">
              Experimente limpar a pesquisa ou escolher outra categoria.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('todos');
                setReadyOnly(false);
                setSearchTerm('');
              }}
              className="mt-4 px-4 py-2 bg-[#2B1B14] text-[#FBF6EE] rounded-md text-xs font-semibold hover:bg-[#A84A28] transition-colors"
            >
              Ver todo o cardápio
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3.5 gap-y-7 sm:gap-x-6 sm:gap-y-10">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpenDetails={(p) => setActiveProductModal(p)}
              />
            ))}
          </div>
        )}

        {/* Parties & Custom Orders Block — quiet, warm, direct */}
        <section className="mt-14 sm:mt-20 bg-[#F2E9DC] border border-[#E4D7C5] rounded-lg p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <h2 className="font-display font-medium text-2xl sm:text-3xl text-[#2B1B14] leading-snug">
              Vai fazer festa? Tratamos dos centos de salgados e do bolo inteiro.
            </h2>
            <p className="text-sm text-[#6B584C] leading-relaxed">
              Diga-nos a data, o número de pessoas e o que precisa. Combinamos tudo direto pelo WhatsApp, sem complicações.
            </p>
          </div>

          <a
            href={buildWhatsAppUrl(
              'Olá! Gostaria de encomendar bolos e salgados para uma festa no Mundo dos Doces E&A.'
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#3F5A45] hover:bg-[#314736] text-[#FBF6EE] text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <span>Encomendar no WhatsApp</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </section>
      </main>

      {/* Simple 3-column Footer */}
      <footer className="bg-[#2B1B14] text-[#E4D7C5] pt-12 pb-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pb-10 border-b border-[#432E24]">
            <div className="space-y-2.5">
              <p className="font-display font-semibold text-xl text-[#FBF6EE]">
                Mundo dos Doces E&amp;A
              </p>
              <p className="text-sm text-[#CBBAA9] leading-relaxed">
                Pastelaria familiar em Luanda. Pedidos pelo site ou direto no WhatsApp.
              </p>
            </div>

            <div className="space-y-2 text-sm text-[#CBBAA9]">
              <p className="font-semibold text-[#FBF6EE]">Horário e levantamento</p>
              <p>Segunda a sexta: 08h às 19h</p>
              <p>Sábado: 08h30 às 18h</p>
              <p className="text-xs text-[#9A897D] pt-1">{STORE_CONFIG.pickupAddress}</p>
            </div>

            <div className="space-y-2.5 text-sm">
              <p className="font-semibold text-[#FBF6EE]">Atendimento</p>
              <div className="flex flex-col items-start gap-2">
                <a
                  href={buildWhatsAppUrl(
                    'Olá! Gostaria de falar com o Mundo dos Doces E&A.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#E8C7A8] hover:text-white underline underline-offset-4"
                >
                  WhatsApp: 956 608 576
                </a>
                <Link
                  href="/pedido"
                  className="text-[#CBBAA9] hover:text-white underline underline-offset-4"
                >
                  Acompanhar o meu pedido
                </Link>
              </div>
            </div>
          </div>

          <p className="pt-6 text-xs text-[#9A897D]">
            © 2026 Mundo dos Doces E&amp;A
          </p>
        </div>
      </footer>

      <MobileCartBar />

      <ProductModal
        product={activeProductModal}
        onClose={() => setActiveProductModal(null)}
        onReviewSubmitted={(productId, rating, reviewsCount) => {
          setProducts((prev) =>
            prev.map((p) =>
              p.id === productId ? { ...p, rating, reviewsCount } : p
            )
          );
          setActiveProductModal((prev) =>
            prev && prev.id === productId ? { ...prev, rating, reviewsCount } : prev
          );
        }}
      />

      <CartDrawer onProceedToCheckout={() => setIsCheckoutOpen(true)} />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderSuccess={(order) => setLastOrder(order)}
      />

      <OrderSuccessModal
        order={lastOrder}
        onClose={() => setLastOrder(null)}
      />
    </div>
  );
}

export default function Home() {
  return (
    <CartProvider>
      <MarketplaceApp />
    </CartProvider>
  );
}
