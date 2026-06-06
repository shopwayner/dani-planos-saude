export const DANI_WHATSAPP_NUMBER = "5527992665961";

export function makeWhatsAppUrl(message: string, phone = DANI_WHATSAPP_NUMBER) {
  return `https://wa.me/${phone || DANI_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function openWhatsApp(message: string, phone?: string) {
  window.open(makeWhatsAppUrl(message, phone), "_blank", "noopener,noreferrer");
}

export function shortQuoteMessage(planType?: string) {
  const suffix = planType ? `\n\nTipo de plano: ${planType}` : "";
  return `Olá, Dani! Vim pelo site e quero uma cotação de plano de saúde.${suffix}`;
}
