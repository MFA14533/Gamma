type Documentary = {
  slug:string;
  posterWidth:number;
  title:string;
  time:string;
  fullUrl:string;
  fullTime:string;
  description:string;
  captions?:string;
  recordings?:{label:string;url:string;time:string}[];
};

const documentaries:Documentary[] = [
  {
    slug:'fahrettin-yakuphanoglu', posterWidth:1280,
    title:'Fahrettin Yakuphanoğlu', time:'00:48',
    captions:'/media/fahrettin-yakuphanoglu.tr.vtt',
    fullUrl:'https://drive.google.com/file/d/1rlRlk4q6JUUYkRvDhtuvasTAv4QFsfvy/view?usp=drivesdk',
    fullTime:'21:46',
    description:'Fahrettin Yakuphanoğlu, laboratuvardan kendi şirketini kurmaya uzanan yolculuğunu anlatıyor.'
  },
  {
    slug:'musikinin-zirvesinde', posterWidth:1152,
    title:'Musikinin Zirvesinde', time:'00:33',
    fullUrl:'https://drive.google.com/file/d/1R288j299tHnRA5LNlTSibeSJbAck1Yww/view?usp=drivesdk', fullTime:'15:22',
    description:'Naci Sönmez, Elazığ’da sesini nasıl keşfettiğini ve ona yol gösteren hocalarını anlatıyor.',
    recordings:[
      {label:'Ud kaydı 1', time:'03:34', url:'https://drive.google.com/file/d/1hXO2TGoz-69NB66IO9A-3e2ULHCCP0OS/view?usp=drivesdk'},
      {label:'Ud kaydı 2', time:'03:49', url:'https://drive.google.com/file/d/1JKZq14Wltb5VldNBOV31ChA9NaORSUmV/view?usp=drivesdk'}
    ]
  },
  {
    slug:'40-yillik-hatir', posterWidth:960,
    title:'40 Yıllık Hatır', time:'00:47',
    fullUrl:'https://drive.google.com/file/d/1Ir9P8VeXE0JUodsTpHomSlyM8O0fuMTl/view?usp=drivesdk', fullTime:'15:00',
    description:'Harput’ta bir konağın avlusundan içeri giriyor, porselen fincanların izinde kahvenin geçmişine bakıyoruz.'
  },
];

export const films = documentaries.map(entry=>({
  ...entry,
  url:'/media/'+entry.slug+'.mp4',
  poster:'/media/'+entry.slug+'.webp',
  smallPoster:'/media/'+entry.slug+'-640.webp',
  service:'Kurumsal Tanıtım Filmi'
}));
export type Film = typeof films[number];

export const clients = [
  {name:'Sun Brothers', handle:'sunbrotherspizzaelazig', logo:'sun-brothers.webp', style:'sun'},
  {name:'Butik Berilla', handle:'butikberilla', logo:'berilla.webp', style:'berilla'},
  {name:'Vanessa', handle:'vanessaabutik', logo:'vanessa.webp', style:'vanessa'},
  {name:'Turkuaz Gayrimenkul', handle:'turkuazgayrimenkulveinsaat', logo:'turkuaz.webp', style:'turkuaz'},
  {name:'Güneş Tatlı Dondurma', handle:'gunestatlidondurma', logo:'gunes.jpg', style:'gunes'},
  {name:'Taha Ev Premium', handle:'tahaevpremium', logo:'taha-ev-premium.jpg', style:'taha'}
] as const;
