export const categories = {
  featured: 'Seçki',
  docs: 'Belgesel',
  shorts: 'Kısa film',
  reels: 'Reels'
} as const;

export type View = keyof typeof categories;

type Entry = {
  slug: string;
  title: string;
  category: Exclude<View, 'featured'>;
  type: string;
  time: string;
  description: string;
  featured?: boolean;
  captions?: string;
  recordings?: {label:string; url:string; time:string}[];
} & ({fullUrl:string; fullTime:string} | {fullUrl?:never; fullTime?:never});

const catalogue: Entry[] = [
  {
    slug:'sonsuz-dongu', category:'shorts', featured:true,
    title:'Sonsuz Döngü', type:'Kısa film fragmanı', time:'00:30',
    description:'Bir bildirim, bir sipariş, bir kapı zili. Aynı gün kaç kez yaşanabilir?'
  },
  {
    slug:'sun-brothers', category:'reels', featured:true,
    title:'Sun Brothers', type:'Ürün videosu', time:'00:32',
    description:'Dilimler kayboluyor, malzemeler markanın adını yazıyor.'
  },
  {
    slug:'fahrettin-yakuphanoglu', category:'docs', featured:true,
    title:'Fahrettin Yakuphanoğlu', type:'Belgeselden kesit', time:'00:48',
    captions:'/media/fahrettin-yakuphanoglu.tr.vtt',
    fullUrl:'https://drive.google.com/file/d/1rlRlk4q6JUUYkRvDhtuvasTAv4QFsfvy/view?usp=drivesdk',
    fullTime:'21:46',
    description:'Fahrettin Yakuphanoğlu, laboratuvardan kendi şirketini kurmaya uzanan yolculuğunu anlatıyor.'
  },
  {
    slug:'musikinin-zirvesinde', category:'docs',
    title:'Musikinin Zirvesinde', type:'Belgeselden kesit', time:'00:33',
    fullUrl:'https://drive.google.com/file/d/1R288j299tHnRA5LNlTSibeSJbAck1Yww/view?usp=drivesdk', fullTime:'15:22',
    description:'Naci Sönmez, Elazığ’da sesini nasıl keşfettiğini ve ona yol gösteren hocalarını anlatıyor.',
    recordings:[
      {label:'Ud kaydı 1', time:'03:34', url:'https://drive.google.com/file/d/1hXO2TGoz-69NB66IO9A-3e2ULHCCP0OS/view?usp=drivesdk'},
      {label:'Ud kaydı 2', time:'03:49', url:'https://drive.google.com/file/d/1JKZq14Wltb5VldNBOV31ChA9NaORSUmV/view?usp=drivesdk'}
    ]
  },
  {
    slug:'40-yillik-hatir', category:'docs',
    title:'40 Yıllık Hatır', type:'Belgeselden kesit', time:'00:47',
    fullUrl:'https://drive.google.com/file/d/1Ir9P8VeXE0JUodsTpHomSlyM8O0fuMTl/view?usp=drivesdk', fullTime:'15:00',
    description:'Harput’ta bir konağın avlusundan içeri giriyor, porselen fincanların izinde kahvenin geçmişine bakıyoruz.'
  },
  {
    slug:'sessiz-kalan', category:'shorts',
    title:'Sessiz Kalan', type:'Kısa filmden kesit', time:'00:28',
    description:'Elazığ’da gece. Bir motosikletli parkta mola veriyor. Sessizliği bir telefon sesi bölüyor.'
  },
  {
    slug:'son-gorulme', category:'shorts',
    title:'Son Görülme', type:'Kısa filmden kesit', time:'00:25',
    description:'Masanın üzerindeki bir fotoğraf, genç bir adamı iki kardeşin çocukluk günlerine götürüyor.'
  },
  {
    slug:'son-mesaj', category:'shorts',
    title:'Son Mesaj', type:'Kısa filmden kesit', time:'00:24',
    description:'Üniversite koridorunda bir genç kadın, göndermeye cesaret edemediği mesajı yazıp siliyor.'
  },
  {
    slug:'ses', category:'shorts',
    title:'Ses', type:'Kısa filmden kesit', time:'00:25',
    description:'İki genç evin içinde bir sesin izini sürüyor. Merdivenin sonunda onları ne bekliyor?'
  },
  {
    slug:'berilla', category:'reels',
    title:'Butik Berilla', type:'Koleksiyon', time:'00:13',
    description:'Bordodan kahverengiye, aynı kadrajda peş peşe değişen takımlar.'
  },
  {
    slug:'kavaktepe', category:'reels',
    title:'Kavaktepe', type:'Drone çekimi', time:'00:12',
    description:'Turkuaz Gayrimenkul için arazinin konumunu havadan çekimler ve hareketli harita işaretleriyle gösterdik.'
  },
  {
    slug:'vanessa-kutu', category:'reels',
    title:'Vanessa', type:'Kutu açılışı', time:'00:31',
    description:'Kutunun içinden çıkan siyah, kırmızı ve beyaz parçaları tek tek yakından görüyoruz.'
  },
  {
    slug:'berilla-gece', category:'reels',
    title:'Berilla', type:'Gece koleksiyonu', time:'00:22',
    description:'Yakın planlarda siyah bir gece elbisesinin ışıkla değişen ışıltısı.'
  },
  {
    slug:'sun-waffle', category:'reels',
    title:'Sun Waffle', type:'Ürün çekimi', time:'00:22',
    description:'Sun Brothers mutfağında çilek, muz ve çikolata kalp biçimindeki waffle’ın üzerinde buluşuyor.'
  },
  {
    slug:'vanessa-detay', category:'reels',
    title:'Vanessa', type:'Stil detayları', time:'00:33',
    description:'Koleksiyonun renklerini, desenlerini ve kumaş dokularını öne çıkaran yakın planlar.'
  },
  {
    slug:'akcakiraz', category:'reels',
    title:'Akçakiraz', type:'Mekân tanıtımı', time:'00:20',
    description:'Turkuaz Gayrimenkul için Akçakiraz’daki araziyi yerinde anlatım ve hava çekimleriyle tanıttık.'
  }
];

const services = {shorts:'Yaratıcı Prodüksiyon', docs:'Kurumsal Tanıtım Filmi', reels:'Sosyal Medya Videosu'};

export const films = catalogue.map(entry => {
  const vertical = entry.category === 'reels';
  return {
    ...entry,
    url:'/media/'+entry.slug+'.mp4',
    poster:'/media/'+entry.slug+'.webp',
    format:vertical?'Dikey':'Yatay',
    size:vertical?'9:16':'16:9',
    width:vertical?720:1280,
    height:vertical?1280:720,
    service:services[entry.category]
  };
});

export type Film = typeof films[number];

type Client = {name:string; handle:string; reel?:string};
export const clients: Client[] = [
  {name:'Sun Brothers', handle:'sunbrotherspizzaelazig', reel:'sun-brothers'},
  {name:'Butik Berilla', handle:'butikberilla', reel:'berilla'},
  {name:'Vanessa', handle:'vanessaabutik', reel:'vanessa-kutu'},
  {name:'Turkuaz Gayrimenkul', handle:'turkuazgayrimenkulveinsaat', reel:'kavaktepe'},
  {name:'Güneş Tatlı Dondurma', handle:'gunestatlidondurma'}
];

export function inView(film:Film, view:View) {
  return view === 'featured' ? !!film.featured : film.category === view;
}

export const filters = (Object.keys(categories) as View[]).map(id => ({
  id, label:categories[id], count:films.filter(film=>inView(film,id)).length
}));
