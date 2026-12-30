export const STORE_CONFIG = {
  name: 'Mundo dos Doces E&A',
  whatsappNumber:
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, '') || '244956608576',
  pickupAddress:
    process.env.NEXT_PUBLIC_PICKUP_ADDRESS?.trim() ||
    'Mundo dos Doces E&A — Luanda (Seg-Sáb das 08h às 19h)',
  multicaixaExpress:
    process.env.NEXT_PUBLIC_MULTICAIXA_EXPRESS?.trim() || '956608576',
  iban: process.env.NEXT_PUBLIC_STORE_IBAN?.trim() || '',
};

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
