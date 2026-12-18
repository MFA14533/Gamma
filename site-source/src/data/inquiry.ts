export const whatsappNumber = '905393231002';

export function quickQuoteUrl(service: string): string {
  const subject = service || 'projem';
  const message = `Merhaba Gamma Productions, ${subject} için teklif almak istiyorum.`;
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildInquiryUrl(data: FormData, service: string): string {
  const field = (name: string) => String(data.get(name) || '').trim();
  const message = [
    'Merhaba Gamma Productions,', '',
    `Adım: ${field('name')}`,
    `Şirket: ${field('company') || 'Belirtilmedi'}`,
    `E-posta: ${field('email') || 'Belirtilmedi'}`,
    `Hizmet: ${service || 'Henüz karar vermedim'}`, '',
    `Projem: ${field('message')}`,
  ].join('\n');
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}
