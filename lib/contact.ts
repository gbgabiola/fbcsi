export function telephoneHref(phone: string): string | undefined {
  const number = phone.replace(/[^\d+]/g, "");
  return /^\+?\d+$/.test(number) ? `tel:${number}` : undefined;
}
