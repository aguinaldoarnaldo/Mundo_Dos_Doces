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
import { Cake, Phone, MapPin, Heart, Sparkles, RefreshCw, AlertCircle } from 'lucide-react';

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

  // Filter products based on category, search, and readyOnly toggle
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

  return (
    <div className="min-h-screen flex flex-col bg-amber-50/20 text-stone-900 selection:bg-rose-500 selection:text-white pb-16 sm:pb-0">
      {/* Top Header */}
      <Header
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 w-full pb-12 sm:pb-16">
        {/* Hero Section (uses active promo banners from /admin as background) */}
        <HeroBanner
          banners={banners}
          onSelectCategory={(catId) => {
            setSelectedCategory(catId as CategoryId);
          }}
          onFilterReadyOnly={() => setReadyOnly((prev) => !prev)}
          isReadyOnly={readyOnly}
        />

        {/* Category Filter and Ready Delivery Switch */}
        <CategoryFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          readyOnly={readyOnly}
          onToggleReadyOnly={() => setReadyOnly((prev) => !prev)}
        />

        {/* Section title & count */}
        <div className="flex items-center justify-between mb-3.5 sm:mb-6">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-lg sm:text-2xl font-bold text-stone-900">
              {selectedCategory === 'todos'
                ? 'Nosso Cardápio Completo'
                : categories.find((c) => c.id === selectedCategory)?.name || 'Cardápio'}
            </h2>
            <span className="text-[11px] sm:text-xs font-bold text-stone-600 bg-stone-200/70 px-2 py-0.5 rounded-full">
              {filteredProducts.length}
            </span>
          </div>

          {(searchTerm || readyOnly || selectedCategory !== 'todos') && (
            <button
              onClick={() => {
                setSelectedCategory('todos');
                setReadyOnly(false);
                setSearchTerm('');
              }}
              className="text-xs font-bold text-rose-600 hover:text-rose-700 underline"
            >
              Limpar filtros
            </button>
          )}
        </div>

        {/* Products Grid - 2 columns on mobile, 4 columns on large desktop */}
        {isLoadingProducts ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl overflow-hidden border border-stone-200/70 animate-pulse"
              >
                <div className="aspect-4/3 bg-stone-200/70" />
                <div className="p-3 sm:p-4 space-y-2.5">
                  <div className="h-3 bg-stone-200/80 rounded w-1/3" />
                  <div className="h-4 bg-stone-200/90 rounded w-4/5" />
                  <div className="h-3 bg-stone-100 rounded w-full hidden sm:block" />
                  <div className="pt-2 flex items-center justify-between">
                    <div className="h-5 bg-stone-200/90 rounded w-1/2" />
                    <div className="h-8 bg-stone-200/70 rounded-xl w-14" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-rose-200 max-w-md mx-auto my-8 sm:my-12">
            <AlertCircle className="w-12 h-12 text-rose-400 mx-auto mb-3" />
            <h3 className="font-display font-bold text-stone-800 text-base sm:text-lg">
              Erro ao carregar o cardápio
            </h3>
            <p className="text-xs text-stone-500 mt-1">{loadError}</p>
            <button
              onClick={() => void loadCatalog()}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-amber-600 text-white rounded-xl text-xs font-bold hover:bg-amber-700 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Tentar novamente</span>
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-stone-200 max-w-md mx-auto my-8 sm:my-12">
            <Cake className="w-12 h-12 text-stone-300 mx-auto mb-3" />
            <h3 className="font-display font-bold text-stone-800 text-base sm:text-lg">
              Nenhum produto encontrado
            </h3>
            <p className="text-xs text-stone-500 mt-1">
              Não encontramos nenhum produto com os filtros selecionados. Tente mudar os termos de busca ou categoria.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('todos');
                setReadyOnly(false);
                setSearchTerm('');
              }}
              className="mt-4 px-4 py-2 bg-amber-600 text-white rounded-xl text-xs font-bold hover:bg-amber-700 transition-colors"
            >
              Ver Cardápio Completo
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-5">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpenDetails={(p) => setActiveProductModal(p)}
              />
            ))}
          </div>
        )}

        {/* Highlight Banner: Encomendas Grandes & Festas */}
        <div className="mt-10 sm:mt-16 bg-gradient-to-r from-rose-950 via-stone-900 to-amber-950 rounded-2xl sm:rounded-3xl p-5 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-5 sm:gap-6 shadow-xl">
          <div className="space-y-2 max-w-xl text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/30 text-rose-300 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Eventos, Aniversários & Festas</span>
            </div>
            <h3 className="font-display text-xl sm:text-3xl font-extrabold leading-tight">
              Precisa de centos de salgados e bolos personalizados?
            </h3>
            <p className="text-stone-300 text-xs sm:text-sm font-normal leading-relaxed">
              Fazemos encomendas personalizadas com antecedência para aniversários, empresas e celebrações de família. Fale diretamente com a nossa confeiteira.
            </p>
          </div>

          <a
            href="https://wa.me/244956608576?text=Ol%C3%A1%21%20%F0%9F%8E%82%F0%9F%8D%B0%F0%9F%8D%A8%20Gostaria%20de%20fazer%20um%20or%C3%A7amento%20para%20um%20evento%20no%20Mundo%20dos%20Doces%20E%26A."
            target="_blank"
            rel="noopener noreferrer"
            className="w-full md:w-auto text-center px-6 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold rounded-2xl shadow-lg shadow-emerald-950/20 text-xs sm:text-sm whitespace-nowrap transition-all transform active:scale-95 shrink-0"
          >
            Falar pelo WhatsApp 💬
          </a>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-stone-900 text-stone-300 border-t border-stone-800 pt-10 sm:pt-12 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-stone-800">
            {/* Col 1 */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-400 flex items-center justify-center text-white font-display font-black text-xs">
                  MD
                </div>
                <span className="font-display font-bold text-lg text-white">Mundo dos Doces E&amp;A 🎂🍰🍨</span>
              </div>
              <p className="text-xs text-stone-400 leading-relaxed">
                A melhor confeitaria artesanal de bolos gelados gourmet, bolos de pote aveludados, doces finos e salgados selecionados para o seu dia a dia e celebrações.
              </p>
              <div className="flex items-center gap-3 pt-1 text-stone-400">
                <a
                  href="#"
                  className="p-2 rounded-lg bg-stone-800 hover:text-white transition-colors"
                  aria-label="Instagram"
                >
                  <svg className="w-4 h-4 fill-currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </a>
                <a
                  href="#"
                  className="p-2 rounded-lg bg-stone-800 hover:text-white transition-colors"
                  aria-label="WhatsApp"
                >
                  <Phone className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Col 2 */}
            <div>
              <h4 className="font-display font-bold text-white text-sm mb-3">Especialidades</h4>
              <ul className="space-y-2 text-xs text-stone-400">
                <li>Bolos Gelados de Coco Cremoso</li>
                <li>Bolos no Pote Dois Amores & Ninho</li>
                <li>Coxinhas de Frango com Catupiry Real</li>
                <li>Bandejas Mistas para Coffee Break</li>
                <li>Bolos Inteiros Festivos Decorados</li>
              </ul>
            </div>

            {/* Col 3 */}
            <div>
              <h4 className="font-display font-bold text-white text-sm mb-3">Horário & Atendimento</h4>
              <div className="space-y-2 text-xs text-stone-400">
                <p>
                  <strong>Segunda a Sexta:</strong> 08h00 às 19h00
                </p>
                <p>
                  <strong>Sábados:</strong> 08h30 às 18h00
                </p>
                <p>
                  <strong>Domingos & Feriados:</strong> Apenas encomendas prévias
                </p>
                <div className="flex items-center gap-1.5 text-stone-300 pt-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>Luanda, Angola</span>
                </div>
              </div>
            </div>

            {/* Col 4 */}
            <div>
              <h4 className="font-display font-bold text-white text-sm mb-3">Encomendas Especiais</h4>
              <p className="text-xs text-stone-400 mb-3 leading-relaxed">
                Bolos personalizados, caixas para presente e centos de salgados frescos para festas e empresas.
              </p>
              <a
                href="https://wa.me/244956608576?text=Ol%C3%A1%21%20%F0%9F%8E%82%F0%9F%8D%B0%F0%9F%8D%A8%20Gostaria%20de%20fazer%20uma%20encomenda%20especial%20no%20Mundo%20dos%20Doces%20E%26A."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-2.5 px-3 bg-emerald-600/90 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>Encomendar pelo WhatsApp</span>
              </a>
              <Link
                href="/pedido"
                className="mt-2 w-full flex items-center justify-center gap-2 py-2 px-3 bg-stone-800 hover:bg-stone-700 text-amber-300 rounded-xl text-xs font-bold border border-stone-700 transition-colors"
              >
                <span>Acompanhar meu Pedido</span>
              </Link>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-3">
            <p>© 2026 Mundo dos Doces E&amp;A 🎂🍰🍨 Todos os direitos reservados.</p>
            <p className="flex items-center gap-1">
              Feito com <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> para os amantes da alta confeitaria.
            </p>
          </div>
        </div>
      </footer>

      {/* Floating mobile cart bar */}
      <MobileCartBar />

      {/* Modals & Drawers */}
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

      <CartDrawer
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
      />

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
