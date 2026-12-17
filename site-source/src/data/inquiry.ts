export const whatsappNumber = '905393231002';

export function buildInquiryUrl(data: FormData, service: string): string {
  const field = (name: string) => String(data.get(name) || '').trim();
  const message = [
    'Merhaba Gamma Productions,', '',
    `Adım: ${field('name')}`,
    `Şirket: ${field('company') || 'Belirtilmedi'}`,
    `E-posta: ${field('email') || 'Belirtilmedi'}`,
    `Hizmet: ${service}`, '',
    `Projem: ${field('message')}`,
  ].join('\n');
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}
