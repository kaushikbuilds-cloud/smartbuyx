// wa.me deep link -- works without the shop owner installing anything.
// Phone must be in international format (country code, no leading +/00/spaces).
export function whatsappLink(phone: string, message: string): string {
  const digits = phone.replace(/[^0-9]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function telLink(phone: string): string {
  return `tel:${phone.replace(/[^0-9+]/g, "")}`;
}
