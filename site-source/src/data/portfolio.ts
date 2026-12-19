export const films = [
  {
    title: 'Sonsuz Döngü',
    type: 'Kısa film fragmanı',
    format: 'Yatay',
    size: '16:9',
    time: '00:30',
    width: 1280,
    height: 720,
    url: '/media/sonsuz-dongu.mp4',
    poster: '/media/sonsuz-dongu.webp',
    description: 'Bir bildirim, bir sipariş, bir kapı zili. Aynı gün kaç kez yaşanabilir?',
    service: 'Yaratıcı Prodüksiyon'
  },
  {
    title: 'Sun Brothers',
    type: 'Ürün videosu',
    format: 'Dikey',
    size: '9:16',
    time: '00:32',
    width: 720,
    height: 1280,
    url: '/media/sun-brothers.mp4',
    poster: '/media/sun-brothers.webp',
    description: 'Dilimler kayboluyor, malzemeler markanın adını yazıyor.',
    service: 'Sosyal Medya Videosu'
  },
  {
    title: 'Fahrettin Yakuphanoğlu',
    type: 'Belgeselden kesit',
    format: 'Yatay',
    size: '16:9',
    time: '00:48',
    width: 1280,
    height: 720,
    url: '/media/fahrettin-yakuphanoglu.mp4',
    poster: '/media/fahrettin-yakuphanoglu.webp',
    captions: '/media/fahrettin-yakuphanoglu.tr.vtt',
    fullUrl: 'https://drive.google.com/file/d/1rlRlk4q6JUUYkRvDhtuvasTAv4QFsfvy/view?usp=drivesdk',
    fullTime: '21:46',
    description: 'Fahrettin Yakuphanoğlu, laboratuvardan kendi şirketini kurmaya uzanan yolculuğunu anlatıyor.',
    service: 'Kurumsal Tanıtım Filmi'
  }
] as const;
