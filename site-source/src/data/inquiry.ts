export const whatsappNumber = '905393231002';

// Only the chosen service appears in the short link. Project details and
// personal text are encoded by buildInquiryUrl after the visitor submits.
const prompts: Record<string, { question:string; hint:string }> = {
  'Reklam Filmi': {
    question:'Ürün çekimi ve farklı yayın süreleri için seçeneklerinizi paylaşır mısınız?',
    hint:'Hangi ürünü, nerede çekeceğiz? Reklam hangi mecrada yayımlanacak?'
  },
  'Kurumsal Tanıtım Filmi': {
    question:'Çekim planı ve teslim süresi hakkında bilgi alabilir miyim?',
    hint:'Tesisin konumunu, tanıtılacak bölümleri ve hedef teslim tarihini yazın.'
  },
  'Sosyal Medya Videosu': {
    question:'Reels çekimi ve kurgu için nasıl bir plan önerirsiniz?',
    hint:'Çekim yapılacak ilçeyi, Instagram, TikTok veya YouTube için kaç video istediğinizi yazın.'
  },
  'Drone Çekimi': {
    question:'Konuma göre çekim uygunluğunu birlikte değerlendirebilir miyiz?',
    hint:'Çekim konumunu, havadan görmek istediğiniz alanı ve düşündüğünüz tarihi yazın.'
  },
  'Kurgu & Renk Düzenleme': {
    question:'Görüntüleri değerlendirebilmeniz için nasıl paylaşabilirim?',
    hint:'Ham görüntü süresini, hedef video uzunluğunu ve hangi düzenlemeleri istediğinizi yazın.'
  },
  'Yaratıcı Prodüksiyon': {
    question:'Projemin hazırlık ve çekim takvimini birlikte planlayabilir miyiz?',
    hint:'Fikrinizi, projenin gösterileceği yeri ve hedef tarihi yazın.'
  }
};

export function projectHint(service:string):string {
  return prompts[service]?.hint ?? 'Aklınızdaki fikir, çekim yeri ve hedeflediğiniz tarih…';
}

export function quickQuoteUrl(service: string): string {
  const subject = service || 'projem';
  const message = [`Merhaba Gamma Productions, ${subject} için teklif almak istiyorum.`,prompts[service]?.question].filter(Boolean).join(' ');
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
