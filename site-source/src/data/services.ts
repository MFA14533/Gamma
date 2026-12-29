// Service destinations, not branch addresses.
export const nearbyProvinces = ['Malatya','Bingöl','Tunceli','Diyarbakır','Erzincan'] as const;
export const nearbyList = nearbyProvinces.slice(0,-1).join(', ')+' ve '+nearbyProvinces[nearbyProvinces.length-1];

export const services = [
  {
    "slug": "elazig-reklam-filmi",
    "title": "Reklam Filmi",
    "tag": "ÜRÜN VE MARKA",
    "image": "product.webp",
    "preview": "product-768.webp",
    "text": "Ürününüzü hangi özelliğiyle hatırlasınlar? Bu fikri kısa bir senaryoya dönüştürüyor, ürünü ışık ve yakın planlarla öne çıkarıyoruz. Filmi yayınlayacağınız mecraya göre farklı sürelerde hazırlıyoruz.",
    "items": [
      "Konsept ve senaryo",
      "Ürün çekimi",
      "Marka filmi"
    ]
  },
  {
    "slug": "elazig-tanitim-filmi",
    "title": "Kurumsal Tanıtım Filmi",
    "tag": "EKİBİNİZ VE ÜRETİMİNİZ",
    "image": "concept-corporate.webp",
    "text": "İşletmenizi, işi yapan insanların gözünden anlatıyoruz. Üretim alanından ekip röportajlarına kadar çekimleri çalışma düzeninize göre planlıyor, fuar, sunum veya web siteniz için kurguluyoruz.",
    "items": [
      "Şirket tanıtımı",
      "Röportaj",
      "Kurumsal belgesel"
    ]
  },
  {
    "slug": "elazig-drone-cekimi",
    "title": "Drone Çekimi",
    "tag": "HAVADAN GÖRÜNTÜLEME",
    "image": "aerial.webp",
    "preview": "aerial-768.webp",
    "text": "Tesisinizi, otelinizi ya da projenizi çevresiyle birlikte gösteriyoruz. Uçuş rotasını konuma, hava koşullarına ve gerekli izinlere göre planlıyor, hava çekimlerini yerden çekilen sahnelerle birleştiriyoruz.",
    "items": [
      "Hava çekimi",
      "Mekân tanıtımı",
      "Sinematik planlar"
    ]
  },
  {
    "slug": "elazig-sosyal-medya-videosu",
    "title": "Sosyal Medya Videosu",
    "tag": "REELS VE DİKEY VİDEO",
    "image": "concept-vertical.webp",
    "text": "İlk saniyede neyin dikkat çekeceğini birlikte belirliyoruz. Instagram Reels, TikTok ve YouTube Shorts için dikey çekimler yapıyor, her videoyu altyazı ve ses tasarımıyla yayına hazırlıyoruz.",
    "items": [
      "Dikey ve yatay çekim",
      "Kısa kurgu",
      "Altyazı"
    ]
  },
  {
    "slug": "elazig-video-kurgu",
    "title": "Kurgu & Renk Düzenleme",
    "tag": "GÖRÜNTÜ VE SES",
    "image": "concept-product.webp",
    "text": "Elinizdeki görüntülerden başlayabiliriz. Sahne sırasını ve ritmi kuruyor, DaVinci Resolve Studio ile planlar arasındaki renk farklarını gideriyor, diyalog ve müziği dengeliyoruz.",
    "items": [
      "Video kurgu",
      "Renk düzenleme",
      "Ses tasarımı"
    ]
  },
  {
    "slug": "elazig-video-produksiyon",
    "title": "Yaratıcı Prodüksiyon",
    "tag": "ÖZEL PROJELER",
    "image": "cinema.webp",
    "preview": "cinema-768.webp",
    "text": "Bir belgesel, kısa film, lansman ya da canlı yayın için fikriniz mi var? İçeriğinize uygun anlatım biçimini belirliyor, çekimi, hareketli grafikleri ve yayın hazırlığını tek bir planda topluyoruz.",
    "items": [
      "Kısa film",
      "Hareketli grafik",
      "Sahne arkası ve canlı yayın"
    ]
  }
] as const;
