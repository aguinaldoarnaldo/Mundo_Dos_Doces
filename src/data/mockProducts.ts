import { Product } from '@/types';

export const CATEGORIES = [
  { id: 'todos', name: 'Todos os Mimos', icon: 'Sparkles' },
  { id: 'bolos-gelados', name: 'Bolos Gelados Gourmet', icon: 'Cake' },
  { id: 'bolos-no-pote', name: 'Bolos no Pote', icon: 'Package' },
  { id: 'salgados', name: 'Salgados Finos & Festas', icon: 'Utensils' },
  { id: 'doces', name: 'Docinhos & Sobremesas', icon: 'Cookie' },
  { id: 'bebidas', name: 'Bebidas Refrescantes', icon: 'Coffee' },
] as const;

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'bolo-gelado-coco-toalha-felpuda',
    name: 'Bolo Gelado de Coco Cremoso (Toalha Felpuda)',
    slug: 'bolo-gelado-coco-cremoso',
    category: 'bolos-gelados',
    description: 'A clássica receita gourmet irresistível: massa de baunilha super fofa e molhada em calda especial de leite condensado, leite de coco e flocos de coco fresco. Embrulhado no papel alumínio para manter geladíssimo.',
    ingredients: 'Farinha selecionada, ovos, leite condensado artesanal, leite de coco natural, coco ralado fresco em flocos.',
    price: 3500,
    currency: 'Kz',
    image: 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?q=80&w=800&auto=format&fit=crop',
    badge: 'O Mais Vendido ❄️',
    isReadyDelivery: true,
    portion: 'Fatia Generosa (220g)',
    rating: 4.9,
    reviewsCount: 142,
    customizationGroups: [
      {
        id: 'embalagem',
        title: 'Estilo de Apresentação',
        required: true,
        options: [
          { id: 'embrulho-tradicional', name: 'Embrulhado em Alumínio Vintage (Mais geladinho)', priceDelta: 0 },
          { id: 'caixa-presente', name: 'Caixinha Mimo para Presente (+ laço)', priceDelta: 500 }
        ]
      },
      {
        id: 'cobertura-extra',
        title: 'Adicional Especial',
        required: false,
        options: [
          { id: 'extra-coco', name: 'Camada extra de coco em flocos tostado', priceDelta: 400 },
          { id: 'calda-leite-condensado', name: 'Dose extra de calda de leite condensado à parte', priceDelta: 600 }
        ]
      }
    ]
  },
  {
    id: 'bolo-gelado-ninho-nutella',
    name: 'Bolo Gelado de Leite Ninho com Nutella Pura',
    slug: 'bolo-gelado-ninho-nutella',
    category: 'bolos-gelados',
    description: 'Pão de ló leve umedecido com calda de 3 leites, recheado com brigadeiro cremoso de Leite Ninho e generosa camada de Nutella original crocante.',
    ingredients: 'Massa leve de pão de ló, leite Ninho, leite condensado, creme de leite fresco e creme de avelã Nutella.',
    price: 4200,
    currency: 'Kz',
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=800&auto=format&fit=crop',
    badge: 'Favorito dos Clientes ⭐',
    isReadyDelivery: true,
    portion: 'Fatia Gourmet (230g)',
    rating: 5.0,
    reviewsCount: 98,
    customizationGroups: [
      {
        id: 'adicional',
        title: 'Turbine seu Bolo',
        required: false,
        options: [
          { id: 'morangos-frescos', name: 'Morangos frescos picados', priceDelta: 700 },
          { id: 'ninho-polvilhado', name: 'Ninho extra polvilhado no topo', priceDelta: 300 }
        ]
      }
    ]
  },
  {
    id: 'bolo-gelado-brigadeiro-belga',
    name: 'Bolo Gelado Trufado de Chocolate Belga 54%',
    slug: 'bolo-gelado-chocolate-belga',
    category: 'bolos-gelados',
    description: 'Bolo úmido de cacau nobre 100%, embebido em calda de chocolate meio amargo com recheio cremoso de brigadeiro gourmet de chocolate belga e granulado Callebaut.',
    ingredients: 'Cacau 100%, farinha, manteiga, chocolate belga 54%, creme de leite fresco e raspas de chocolate nobre.',
    price: 4000,
    currency: 'Kz',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=800&auto=format&fit=crop',
    badge: 'Intenso & Irresistível',
    isReadyDelivery: true,
    portion: 'Fatia Gourmet (220g)',
    rating: 4.8,
    reviewsCount: 76
  },
  {
    id: 'bolo-inteiro-aniversario-gelado',
    name: 'Bolo Inteiro Gelado Festas & Aniversários',
    slug: 'bolo-inteiro-gelado-festas',
    category: 'bolos-gelados',
    description: 'Bolo inteiro com decoração festiva requintada, ultra molhadinho e recheado. Ideal para celebrações inesquecíveis.',
    price: 28000,
    currency: 'Kz',
    image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?q=80&w=800&auto=format&fit=crop',
    badge: 'Sob Encomenda (24h)',
    isReadyDelivery: false,
    leadTimeHours: 24,
    portion: 'Bolo Inteiro Grande (15 a 20 fatias - aprox. 2.2kg)',
    rating: 4.9,
    reviewsCount: 45,
    customizationGroups: [
      {
        id: 'sabor-massa',
        title: 'Massa Base',
        required: true,
        options: [
          { id: 'massa-baunilha', name: 'Baunilha Fofinha e Molhada', priceDelta: 0 },
          { id: 'massa-chocolate', name: 'Chocolate Cacau Nobre', priceDelta: 1000 },
          { id: 'massa-red-velvet', name: 'Red Velvet Aveludado', priceDelta: 2000 }
        ]
      },
      {
        id: 'recheio-principal',
        title: 'Recheio Principal',
        required: true,
        options: [
          { id: 'recheio-coco-leite-condensado', name: 'Coco Especial com Leite Condensado', priceDelta: 0 },
          { id: 'recheio-ninho-morango', name: 'Leite Ninho com Geleia Artesanal de Morango', priceDelta: 1500 },
          { id: 'recheio-trufado-belga', name: 'Trufado Chocolate Meio Amargo', priceDelta: 2000 }
        ]
      }
    ]
  },
  {
    id: 'pote-dois-amores',
    name: 'Bolo no Pote Dois Amores (Ninho + Brigadeiro)',
    slug: 'bolo-no-pote-dois-amores',
    category: 'bolos-no-pote',
    description: 'Camadas generosas de bolo fofinho entremeadas com autêntico brigadeiro de panela e brigadeiro cremoso de Leite Ninho. Finalizado com confeitos crocantes.',
    price: 2600,
    currency: 'Kz',
    image: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?q=80&w=800&auto=format&fit=crop',
    badge: 'Top Sobremesa',
    isReadyDelivery: true,
    portion: 'Pote Hermético de 250ml',
    rating: 4.9,
    reviewsCount: 180
  },
  {
    id: 'pote-cenoura-chocolate',
    name: 'Bolo no Pote Cenoura com Brigadeiro Vulcão',
    slug: 'bolo-no-pote-cenoura-chocolate',
    category: 'bolos-no-pote',
    description: 'A clássica massa quentinha e fofa de cenoura com cenouras frescas, intercalada com cascata de calda aveludada de chocolate meio amargo.',
    price: 2400,
    currency: 'Kz',
    image: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?q=80&w=800&auto=format&fit=crop',
    badge: 'Receita Caseira ❤️',
    isReadyDelivery: true,
    portion: 'Pote 250ml',
    rating: 4.7,
    reviewsCount: 112
  },
  {
    id: 'pote-maracuja-trufado',
    name: 'Bolo no Pote Mousse de Maracujá com Trufa Negra',
    slug: 'bolo-no-pote-maracuja-trufado',
    category: 'bolos-no-pote',
    description: 'O contraste perfeito entre o azedinho refrescante da mousse de fruta pura de maracujá e a intensidade da ganache trufada de chocolate negro.',
    price: 2700,
    currency: 'Kz',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=800&auto=format&fit=crop',
    badge: 'Equilíbrio Perfeito',
    isReadyDelivery: true,
    portion: 'Pote 250ml',
    rating: 4.8,
    reviewsCount: 64
  },
  {
    id: 'cento-coxinhas-cremosas',
    name: 'Cento de Coxinhas Gourmet com Frango & Catupiry',
    slug: 'cento-coxinhas-frango-catupiry',
    category: 'salgados',
    description: 'Massa artesanal fininha, dourada e crocante à base de caldo de legumes e batata, recheada com peito de frango desfiado temperado com ervas finas e requeijão cremoso autêntico.',
    price: 18500,
    currency: 'Kz',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=800&auto=format&fit=crop',
    badge: 'Rei dos Eventos 👑',
    isReadyDelivery: false,
    leadTimeHours: 6,
    portion: 'Cento com 100 salgadinhos (frescos e quentes)',
    rating: 5.0,
    reviewsCount: 89,
    customizationGroups: [
      {
        id: 'modo-entrega-salgado',
        title: 'Como deseja receber os salgados?',
        required: true,
        options: [
          { id: 'fritos-quentinhos', name: 'Fritos na hora (prontos para servir)', priceDelta: 0 },
          { id: 'congelados-cru', name: 'Congelados para fritar quando quiser', priceDelta: 0 }
        ]
      }
    ]
  },
  {
    id: 'combo-misto-salgados-50',
    name: 'Bandeja Mista de Salgados Finos (50 unidades)',
    slug: 'bandeja-mista-salgados-50',
    category: 'salgados',
    description: 'Seleção dos mais pedidos para pequenas reuniões ou lanche em família: 15 coxinhas cremosas, 15 bolinhas de queijo muçarela com orégano, 10 kibes recheados com hortelã e 10 empadinhas folhadas de frango.',
    price: 9800,
    currency: 'Kz',
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?q=80&w=800&auto=format&fit=crop',
    badge: 'Pronta Entrega 🚀',
    isReadyDelivery: true,
    portion: 'Bandeja com 50 unidades variadas',
    rating: 4.9,
    reviewsCount: 130
  },
  {
    id: 'empadas-folhadas-camarao',
    name: 'Porção de Empadas Folhadas de Camarão ao Creme (6 un.)',
    slug: 'empadas-folhadas-camarao',
    category: 'salgados',
    description: 'Massa amanteigada que derrete na boca, recheada com camarões frescos flambados em azeite de oliva e incorporados em creme aveludado de queijo suave.',
    price: 5500,
    currency: 'Kz',
    image: 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?q=80&w=800&auto=format&fit=crop',
    badge: 'Gourmet Exclusivo',
    isReadyDelivery: true,
    portion: 'Caixa com 6 empadas médias',
    rating: 4.8,
    reviewsCount: 51
  },
  {
    id: 'copo-da-felicidade-morango',
    name: 'Copo da Felicidade: Brownie, Nutella & Morangos',
    slug: 'copo-da-felicidade-morango',
    category: 'doces',
    description: 'Camadas exuberantes de cubos de brownie fudge 70%, brigadeiro branco gourmet, morangos frescos suculentos e generosa finalização de Nutella e crocantes de avelã.',
    price: 3800,
    currency: 'Kz',
    image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?q=80&w=800&auto=format&fit=crop',
    badge: 'Puro Prazer 🍓',
    isReadyDelivery: true,
    portion: 'Copo Bolha Especial 350ml',
    rating: 4.9,
    reviewsCount: 77
  },
  {
    id: 'caixa-brigadeiros-gourmet-12',
    name: 'Caixa Degustação de Brigadeiros Artesanais (12 un.)',
    slug: 'caixa-brigadeiros-artesanais-12',
    category: 'doces',
    description: 'Caixa decorada com 12 brigadeiros enrolados um a um: 3 Tradicionais Belgas, 3 Leite Ninho com Nutella, 3 Pistache Siciliano e 3 Churros com Doce de Leite.',
    price: 6200,
    currency: 'Kz',
    image: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?q=80&w=800&auto=format&fit=crop',
    badge: 'Presente Perfeito 🎁',
    isReadyDelivery: true,
    portion: 'Caixa para Presente com 12 unidades',
    rating: 5.0,
    reviewsCount: 104
  },
  {
    id: 'suco-natural-maracuja-manga',
    name: 'Suco Natural Detox Refrescante: Maracujá & Manga',
    slug: 'suco-natural-maracuja-manga',
    category: 'bebidas',
    description: 'Suco 100% natural sem conservantes, extraído na hora com frutas frescas e um toque sutil de hortelã. Servido bem geladinho.',
    price: 1500,
    currency: 'Kz',
    image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?q=80&w=800&auto=format&fit=crop',
    badge: '100% Fruta Fresca',
    isReadyDelivery: true,
    portion: 'Garrafa 500ml',
    rating: 4.7,
    reviewsCount: 38
  },
  {
    id: 'cafe-gelado-caramelo-flor-sal',
    name: 'Iced Coffee Cremoso de Caramelo com Flor de Sal',
    slug: 'iced-coffee-caramelo-flor-de-sal',
    category: 'bebidas',
    description: 'Espresso encorpado de grãos selecionados batido com leite gelado, calda artesanal de caramelo toffee e um toque equilibrado de flor de sal.',
    price: 2200,
    currency: 'Kz',
    image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?q=80&w=800&auto=format&fit=crop',
    badge: 'Especial Gelado ☕',
    isReadyDelivery: true,
    portion: 'Copo 400ml com tampa e canudo biodegradável',
    rating: 4.8,
    reviewsCount: 49
  }
];

