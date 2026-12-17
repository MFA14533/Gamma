export type PortfolioKind = 'Reklam filmi' | 'Kurumsal film' | 'Dikey içerik' | 'Showreel' | 'Film' | 'Dikey video' | 'Set arkası';

type ProjectInfo = {
  /** Unique, stable slug. Client projects must be approved for public display. */
  id: string;
  title: string;
  description: string;
  kind: PortfolioKind;
  orientation: 'portrait' | 'landscape';
  /** A public path beginning with /, or an HTTPS URL; never a device file path. */
  src: string;
  /** Keep concept visuals distinct from completed customer projects. */
  isConcept?: boolean;
  service?: string;
  /** Only name customers whose attribution is approved. */
  client?: string;
  externalUrl?: string;
  published: boolean;
};

export type PortfolioItem = ProjectInfo & (
  | {mediaType: 'video'; poster: string; captions?: string}
  | {mediaType: 'photo'; alt: string}
);

/**
 * Current entries illustrate creative directions; they do not claim completed client work.
 * To add a real project: provide an approved title, description, category, local/HTTPS src,
 * orientation and published: true. Videos require mediaType: 'video' and a real-frame
 * poster; add a Turkish .vtt captions path for spoken content. Photos require alt text.
 * Use /media/<filename> for files in public/media. Never add a fake showreel play button.
 */
export const portfolioItems: PortfolioItem[] = [
  {
    id: 'urun-konsepti', title: 'Ürünün karakteri.', kind: 'Reklam filmi',
    description: 'Işık, doku ve yakın planlarla ürünün karakterini öne çıkaran bir reklam filmi yaklaşımı.',
    mediaType: 'photo', src: '/images/concept-product.webp',
    alt: 'Ürün yüzeyinin ve ışığın öne çıktığı sinematik reklam görsel konsepti',
    orientation: 'portrait', isConcept: true, service: 'Reklam Filmi', published: true,
  },
  {
    id: 'mekan-konsepti', title: 'Mekânın hikâyesi.', kind: 'Kurumsal film',
    description: 'Mekânın ölçeğini, ışığını ve atmosferini markanın anlatısıyla buluşturan kurumsal film yaklaşımı.',
    mediaType: 'photo', src: '/images/concept-corporate.webp',
    alt: 'Mekânın ölçeğini ve atmosferini anlatan kurumsal film görsel konsepti',
    orientation: 'portrait', isConcept: true, service: 'Kurumsal Tanıtım Filmi', published: true,
  },
  {
    id: 'dikey-konsept', title: 'Dikey kadrajda etki.', kind: 'Dikey içerik',
    description: 'İlk karede dikkat çeken kompozisyon, hareket ve ritimle sosyal medyaya uyarlanan görsel anlatı.',
    mediaType: 'photo', src: '/images/concept-vertical.webp',
    alt: 'Sosyal medya videosu için hazırlanan dikey kadrajlı görsel konsept',
    orientation: 'portrait', isConcept: true, service: 'Sosyal Medya Videosu', published: true,
  },
];

