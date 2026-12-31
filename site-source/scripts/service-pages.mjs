import { protectPage } from './delivery.mjs';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { transformSync } from 'esbuild';
import { nearbyProvinces, nearbyList } from '../src/data/services.ts';
import { stories } from './service-copy.mjs';

const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const json = value => JSON.stringify(value).replaceAll('<','\\u003c');
const arrow = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg>';
const relatedLink = s => `<a href="/${s.slug}/">${esc(s.title)}${arrow}</a>`;

function render(s, all, business, css, quickQuoteUrl) {
  const page = stories[s.slug];
  const title = esc(page.title+' | '+business.name);
  const description = esc(page.description);
  const [file,width,height,alt,caption] = page.still;
  const image = '/images/filmler/'+file+'.webp';
  if (!fs.existsSync('dist'+image)) throw Error('Missing still '+image);
  const url = business.url+s.slug+'/';
  const imgUrl = business.url+image.slice(1);
  const {'@context':context, ...provider} = business;
  delete provider.hasOfferCatalog;
  const data = {
    '@context':context,
    '@graph':[
      provider,
      {'@type':'Service','@id':url+'#service',url,serviceType:s.title,name:page.title,
       description:page.description,image:imgUrl,areaServed:business.areaServed,provider:{'@id':provider['@id']}},
      {'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:[
        {'@type':'ListItem',position:1,name:'Ana sayfa',item:business.url},
        {'@type':'ListItem',position:2,name:'Hizmetler',item:business.url+'#services'},
        {'@type':'ListItem',position:3,name:s.title,item:url}
      ]}
    ]
  };
  const quote = `<a class="quote" href="${esc(quickQuoteUrl(s.title))}" target="_blank" rel="noopener noreferrer">WhatsApp’tan teklif alın ${arrow}</a>`;
  const call = `<a class="more call" href="tel:${business.telephone}" aria-label="Hemen ara, +90 539 323 10 02"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="M6 3H4a2 2 0 0 0-2 2c.4 9 8 16.6 17 17a2 2 0 0 0 2-2v-3.2a1.4 1.4 0 0 0-1.1-1.4l-3.6-.9a1.6 1.6 0 0 0-1.5.4L13 16.5a15 15 0 0 1-5.5-5.6L9.1 9a1.6 1.6 0 0 0 .3-1.4L8.5 4A1.4 1.4 0 0 0 7 3Z"/></svg>Hemen ara</a>`;
  const formUrl = '/?hizmet='+s.slug+'#project-form';
  const index = String(all.indexOf(s)+1).padStart(2,'0');
  const related = page.related.map(slug=>relatedLink(all.find(item=>item.slug===slug))).join('');
  const destination = height>width ? '/#referanslar' : '/#belgeseller';
  return `<!doctype html>
<html lang="tr"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${url}">
<link rel="icon" href="/favicon.png" type="image/png">
<meta name="theme-color" content="#0c0c0d">
<link rel="preload" href="/fonts/font-1.woff2?v=tr2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/font-4.woff2?v=tr2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${css}">
<meta property="og:locale" content="tr_TR"><meta property="og:type" content="website">
<meta property="og:site_name" content="Gamma Productions">
<meta property="og:url" content="${url}"><meta property="og:title" content="${title}">
<meta property="og:description" content="${description}"><meta property="og:image" content="${imgUrl}">
<meta property="og:image:width" content="${width}"><meta property="og:image:height" content="${height}">
<meta property="og:image:alt" content="${esc(alt)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}"><meta name="twitter:image" content="${imgUrl}">
<meta name="twitter:image:alt" content="${esc(alt)}">
<script type="application/ld+json">${json(data)}</script>
</head><body>
<a class="skip" href="#icerik">İçeriğe geç</a>
<header><div class="wrap">
  <a class="brand" href="/" aria-label="Gamma Productions ana sayfa"><img src="/images/gamma-logo-144.webp" width="50" height="40" alt=""><span>GAMMA<small>PRODUCTIONS</small></span></a>
  <nav aria-label="Ana menü"><a href="/#portfolio">Yaklaşımımız</a><a href="/#services">Hizmetler</a><a href="/#about">Stüdyo</a><a class="contact" href="#teklif">Teklif alın ${arrow}</a></nav>
</div></header>
<main id="icerik" class="wrap">
  <nav class="crumb" aria-label="Sayfa yolu"><a href="/">Ana sayfa</a><span>/</span><a href="/#services">Hizmetler</a><span>/</span><span aria-current="page">${esc(s.title)}</span></nav>
  <article>
    <div class="opening${height>width?' portrait':''}">
      <div class="intro">
        <h1><span class="label">Elazığ’da</span> ${esc(page.heading[0])} <em>${esc(page.heading[1])}</em></h1>
        <p class="lead">${esc(page.lead)}</p>
        <div class="actions">${quote}${call}</div>
      </div>
      <figure>
        <span class="still"><img src="${image}" width="${width}" height="${height}" alt="${esc(alt)}" fetchpriority="high"></span>
        <figcaption><span>${esc(caption)}</span><span aria-hidden="true">GP / ${index}</span></figcaption>
      </figure>
    </div>
    <section class="split scene">
      <div><p class="label">Çekimden bir kare</p><h2>${esc(page.example[0])}</h2></div>
      <div><p>${esc(page.example[1])}</p><div class="scene-links"><a class="more" href="#surec">Süreci inceleyin <span aria-hidden="true">↓</span></a><a class="more" href="${destination}">${height>width?'Referanslarımız':'Belgesellerden kesitler'} ${arrow}</a></div></div>
    </section>
    <section id="surec" class="split">
      <div><p class="label">Yapım süreci</p><h2>Nasıl çalışıyoruz?</h2></div>
      <ol>${page.process.map(([name,body])=>`<li><h3>${esc(name)}</h3><p>${esc(body)}</p></li>`).join('')}</ol>
    </section>
    <section class="split">
      <div><p class="label">Sık sorulanlar</p><h2>Proje öncesinde</h2></div>
      <div>${page.faq.map(([question,answer])=>`<details><summary>${esc(question)}</summary><p>${esc(answer)}</p></details>`).join('')}</div>
    </section>
    <section id="teklif" class="split">
      <div><p class="label">${esc(s.title)}</p><h2>Projenizi konuşalım.</h2></div>
      <div><p>${esc(page.brief)}</p>
      <p class="area">Elazığ merkezli ekibimiz ${esc(nearbyList)} illerinde de randevuyla çalışıyor.</p>
      <div class="actions">${quote}<a class="more" href="${formUrl}">Proje formunu açın ${arrow}</a></div>
      <div class="direct"><a href="tel:${business.telephone}">+90 539 323 10 02</a><a href="mailto:${business.email}">${business.email}</a></div></div>
    </section>
  </article>
  <aside class="split" aria-label="İlgili hizmetler"><h2>İlgili hizmetler</h2><div>${related}</div></aside>
</main>
<footer class="wrap"><a href="/">© Gamma Productions · Elazığ</a><a href="/#services">Tüm hizmetler ↑</a></footer>
</body></html>`;
}

export function buildServicePages(home, services, quickQuoteUrl) {
  const schema = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/;
  const business = JSON.parse(home.match(schema)[1]);
  business.areaServed = ['Elazığ', ...nearbyProvinces].map(name=>({'@type':'AdministrativeArea',name}));
  business.contactPoint.areaServed = business.areaServed;
  const slugs = services.map(s=>s.slug);
  if (new Set(slugs).size!==services.length || slugs.some(slug=>!/^elazig-[a-z-]+$/.test(slug) || !stories[slug])) {
    throw Error('Every service must have a unique path and matching story.');
  }
  const css = transformSync(fs.readFileSync('src/service.css','utf8'),{loader:'css',minify:true}).code;
  fs.writeFileSync('dist/assets/service.css',css);
  const cssUrl='/assets/service.css?v='+createHash('sha256').update(css).digest('hex').slice(0,12);
  for(const service of services) {
    fs.mkdirSync('dist/'+service.slug,{recursive:true});
    fs.writeFileSync('dist/'+service.slug+'/index.html',protectPage(render(service,services,business,cssUrl,quickQuoteUrl)));
  }
  const urls=[business.url,...slugs.map(slug=>business.url+slug+'/')];
  // Keep lastmod tied to substantive page edits, never to a routine rebuild.
  const sitemap = fs.readFileSync('dist/sitemap.xml','utf8');
  const listed = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g),m=>m[1]);
  if (listed.length!==urls.length || urls.some(url=>!listed.includes(url))) throw Error('Update public/sitemap.xml for the service routes.');
  business.hasOfferCatalog = {
    '@type':'OfferCatalog',name:'Video prodüksiyon hizmetleri',
    itemListElement:services.map(({title,slug})=>{
      const url=business.url+slug+'/';
      return {'@type':'Offer',url,itemOffered:{'@type':'Service','@id':url+'#service',name:title,url}};
    })
  };
  const {'@context':context,...provider} = business;
  const site = {'@type':'WebSite','@id':business.url+'#website',name:business.name,url:business.url,
    inLanguage:'tr-TR',publisher:{'@id':business['@id']}};
  return home.replace(schema,()=>'<script type="application/ld+json">'+json({'@context':context,'@graph':[provider,site]})+'</script>');
}
