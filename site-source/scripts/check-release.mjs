// Run with Node 24 after the production build. No network requests or customer data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { buildInquiryUrl, quickQuoteUrl, projectHint } from '../src/data/inquiry.ts';
import { services, nearbyProvinces } from '../src/data/services.ts';
import { clients, films } from '../src/data/portfolio.ts';
import { readShowreel } from './showreel.mjs';
import { lensGeometry } from '../src/components/lensFrame.ts';
import rule from './cloudflare-headers.json' with { type: 'json' };

const read = file => readFileSync('dist/' + file, 'utf8');
const home = read('index.html');
const base = 'https://gammaproductions.net/';
const paths = ['', ...services.map(s=>s.slug+'/')];
const pages = new Map(paths.map(path=>[base+path, read(path+'index.html')]));
const fileExists = path => assert(statSync('dist'+path).size>0, path);

test('canonical URLs, contact links and public assets resolve locally', () => {
  const sitemap = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  assert.equal(pages.size, 7);
  assert.deepEqual(sitemap,[...pages.keys()]);
  for (const [url,html] of pages) {
    assert(html.includes('rel="canonical" href="'+url+'"'));
    assert.equal(html.match(/<h1\b/g)?.length,1);
    assert(html.includes('tel:+905393231002'));
    assert(html.includes('mailto:info@gammaproductions.net'));
    for(const [,target] of html.matchAll(/\s(?:href|src|poster)="([^"]+)"/gi)){
      const dest = new URL(target, url);
      if (dest.origin+'/' !== base) {
        assert(['https:','mailto:','tel:'].includes(dest.protocol));
        continue;
      }
      const page = pages.get(dest.origin+dest.pathname);
      if(!page) fileExists(dest.pathname);
      else if(dest.hash) assert(page.includes('id="'+dest.hash.slice(1)+'"'),target);
    }
  }
});

test('local services, site identity and customer-facing information match across all seven pages', () => {
  const titles=new Set(), descriptions=new Set();
  const region=['Elazığ',...nearbyProvinces];
  assert.equal(new Set(region).size,6);
  for(const [url,html] of pages){
    const title=html.match(/<title>([^<]+)<\/title>/)[1];
    const description=html.match(/<meta name="description" content="([^"]+)"/)[1];
    titles.add(title);
    descriptions.add(description);
    assert(title.includes('Elazığ')&&title.includes('Gamma Productions'));
    assert(description.includes('Elazığ')&&description.length<=170);
    for(const kind of ['og','twitter']){
      assert(html.includes(kind+':title" content="'+title+'"'));
      assert(html.includes(kind+':description" content="'+description+'"'));
    }
    const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'];
    const business=graph.find(x=>x['@type']==='Organization');
    assert.equal(business.url,base);
    assert(!business.address.streetAddress);
    assert.deepEqual(business.areaServed.map(x=>x.name),region);
    assert.deepEqual(business.contactPoint.areaServed,business.areaServed);
    const visible=html.split('<body>')[1];
    for (const province of region) assert(visible.includes(province),url+' '+province);
    if (url===base){
      assert.equal(graph.find(x=>x['@type']==='WebSite').publisher['@id'],business['@id']);
      const offers=business.hasOfferCatalog.itemListElement;
      assert.deepEqual(offers.map(o=>o.url),paths.slice(1).map(p=>base+p));
      const direct=visible.match(/class="service-guide">([\s\S]*?)<\/div>/)[1];
      for (const key of ['reklam-filmi','tanitim-filmi','sosyal-medya-videosu']) assert(direct.includes('href="/elazig-'+key+'/"'));
      assert(/sosyal medya.+Reels/.test(description));
    }else{
      const service=graph.find(x=>x['@type']==='Service');
      assert.equal(service.url,url);
      assert.equal(service.provider['@id'],business['@id']);
      assert.deepEqual(service.areaServed,business.areaServed);
      assert.equal(graph.find(x=>x['@type']==='BreadcrumbList').itemListElement.at(-1).item,url);
    }
  }
  assert.equal(titles.size,pages.size);
  assert.equal(descriptions.size,pages.size);
});

test('policy precedes resources, external tabs are isolated and integrity matches', () => {
  for(const [url,html] of pages) {
    const policy = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/);
    assert(policy && policy.index < html.search(/<(link|script|img)\b/),url);
    for(const rule of ["default-src 'none'","object-src 'none'","base-uri 'none'","form-action 'none'","style-src 'self'","script-src-attr 'none'"]){
      assert(policy[1].split('; ').includes(rule),rule);
    }
    assert(!/unsafe-inline|unsafe-eval/.test(policy[1]));
    assert(!/\s(?:style|on\w+)="/i.test(html));
    assert(html.includes('<meta name="referrer" content="same-origin">'));
    for (const [tag] of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) {
      assert(tag.includes('rel="noopener noreferrer"'),tag);
    }
    for(const [,json] of html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)) JSON.parse(json);
    const assets=[...html.matchAll(/<(?:script data-cfasync="false" defer src|link rel="stylesheet" href)="(\/assets\/[\w.-]+)\?[^"]+" integrity="sha384-([^"]+)"/g)];
    assert.equal(assets.length,url===base?2:1);
    for(const [,path,digest] of assets) {
      assert.equal(createHash('sha384').update(readFileSync('dist'+path)).digest('base64'),digest);
    }
  }
});

test('contact waits for hydration and WhatsApp keeps Turkish text in a single message', () => {
  assert.match(home, /<form id="project-form" method="post"/);
  assert.match(home, /<fieldset disabled="" class="project-fields">[\s\S]*?<button type="submit"[\s\S]*?<\/fieldset>/);
  assert.match(home, /class="form-alternative">[^<]+<a href="https:\/\/wa.me\/905393231002/);
  const data = new FormData();
  data.set('name','  Örnek İsim  ');
  data.set('message','Çekim & kurgu + renk #1\nElazığ’da çekim 🎬');
  for (const service of services) {
    assert(pages.get(base+service.slug+'/').includes('/?hizmet='+service.slug+'#project-form'));
    for(const link of [quickQuoteUrl(service.title), buildInquiryUrl(data,service.title)]) {
      const url = new URL(link);
      assert.equal(url.origin+url.pathname,'https://wa.me/905393231002');
      assert.deepEqual([...url.searchParams.keys()],['text']);
      assert.equal(url.hash,'');
      assert(url.searchParams.get('text').includes(service.title));
    }
    const body = new URL(buildInquiryUrl(data,service.title)).searchParams.get('text');
    assert(body.includes('Adım: Örnek İsim\n'));
    assert(body.endsWith(data.get('message')));
  }
});

test('each service provides a matching quote, a direct call and specific project guidance', () => {
  const hints = new Set();
  for (const {slug,title} of services) {
    const page = pages.get(base+slug+'/');
    const quote = quickQuoteUrl(title);
    const message = new URL(quote).searchParams.get('text');
    assert.equal(page.split('href="'+quote+'"').length-1,2);
    assert(message.startsWith('Merhaba Gamma Productions, '+title+' için teklif almak istiyorum.'));
    assert(message.endsWith('?') && !message.includes('undefined'));
    assert.match(page, /class="more call" href="tel:\+905393231002"/);
    assert(page.includes('href="#surec"'));
    assert(projectHint(title)!==projectHint(''));
    hints.add(projectHint(title));
  }
  assert.equal(hints.size,services.length);
  assert(!read('assets/service.css').includes('object-fit:cover'));
  assert(!new URL(quickQuoteUrl('')).searchParams.get('text').includes('undefined'));
});

test('all preloaded font URLs match the delivered font faces', () => {
  for (const [url,html] of pages) {
    const css=read(url===base?'assets/style.css':'assets/service.css');
    const fonts=[...html.matchAll(/href="(\/fonts\/font-\d+\.woff2\?v=[a-z0-9]+)"/g)];
    assert.equal(fonts.length,2);
    for (const [,file] of fonts) assert(css.includes(file));
  }
});

test('media stays on demand, documentary inquiries and client references match', () => {
  assert(!home.includes('<video') && !home.includes('<iframe'));
  assert.equal(films.length,3);
  for (const f of films) {
    assert.equal(f.service,services.find(s=>s.slug==='elazig-video-produksiyon').title);
    for(const path of [f.url,f.poster,f.smallPoster,f.captions].filter(Boolean))fileExists(path);
    assert(home.includes('data-film="'+f.slug+'"'));
  }
  for (const c of clients) assert(home.includes('https://www.instagram.com/'+c.handle+'/'));
  assert.equal(home.match(/<source media="\(max-width:760px\)"[^>]*1080w"/g)?.length,2);
});

test('one studio screen, three reachable documentaries and no empty showreel', () => {
  const hero=home.split('class="hero-actions">')[1].split('</div>')[0];
  const story=home.split('id="portfolio"')[1].split('</section>')[0];
  assert(story.includes('YAKLAŞIMIMIZ') && story.includes('href="#contact"'));
  assert.equal(home.match(/id="film-player"/g)?.length,1);
  assert.equal(story.match(/aria-controls="film-screen"/g)?.length,2);
  const links=story.match(/<a class="film-frame"[^>]+>/g);
  assert.equal(links.length, films.length);
  assert.equal(links.filter(link=>!link.includes(' hidden=')).length,1);
  for (const f of films) assert(links.some(link=>link.includes('href="'+f.url+'"')));
  const reel=readShowreel('public');
  assert.deepEqual(readShowreel('dist'),reel);
  assert(hero.includes('href="#contact"'));
  if (reel) {
    assert(hero.includes('href="'+reel.url+'"') && hero.includes('aria-controls="film-player"'));
    for(const file of Object.values(reel)) {
      fileExists(file);
      assert(read('assets/app.js').includes(file));
    }
  } else {
    assert(hero.includes('href="#portfolio"'));
    assert.doesNotMatch(home,/gamma-showreel|showreel/i);
    assert(!read('assets/app.js').includes('/media/gamma-showreel.mp4'));
  }
  for(const html of pages.values()) assert(!html.includes('>Çalışmalar</a>'));
});

test('only the expected application bundle, stylesheet and structured data may load', () => {
  for (const [url, html] of pages) {
    const interactive = url === base;
    const policy = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/)[1].split('; ');
    for (const directive of ['worker-src', 'manifest-src', 'frame-src', 'connect-src', 'style-src-attr']) {
      assert(policy.includes(directive + " 'none'"), directive);
    }
    for (const kind of ['script', 'media']) {
      assert(policy.includes(kind + '-src ' + (interactive ? "'self'" : "'none'")), url);
    }
    const code = html.replace(/<script type="application\/ld\+json">([^<]+)<\/script>/g, (_, json) => {
      JSON.parse(json);
      return '';
    });
    const scripts = code.match(/<script\b/gi) || [];
    assert.equal(scripts.length, interactive ? 1 : 0, url);
    if (interactive) assert.match(code, /<script data-cfasync="false" defer src="\/assets\/app\.js\?v=[a-f0-9]{16}" integrity="sha384-[a-zA-Z0-9+/]{64}"><\/script>/);
    const sheets = code.match(/<link\b[^>]*stylesheet[^>]*>/gi) || [];
    assert.equal(sheets.length, 1, url);
    assert(sheets[0].includes('href="/assets/' + (interactive ? 'style' : 'service') + '.css?v='));
    assert(!/<(?:iframe|base|embed|object|style)\b/i.test(code));
  }
});

test('no external media or unexpected contact destinations are included', () => {
  for (const [url, html] of pages) {
    for (const [, attr, raw] of html.matchAll(/\s(src|poster|href)="([^"]+)"/gi)) {
      const dest = new URL(raw, url);
      if (dest.origin + '/' === base) continue;
      assert.equal(attr, 'href');
      assert(!dest.username && !dest.password);
      if (dest.origin === 'https://wa.me') assert.equal(dest.pathname, '/905393231002');
      else if (dest.origin !== 'https://www.instagram.com') {
        assert(['tel:+905393231002', 'mailto:info@gammaproductions.net'].includes(raw), raw);
      }
    }
  }
});

const scenes = [...home.matchAll(/<article class="equipment-panel scene-([\w-]+)"[^>]*>([\s\S]*?)<\/article>/g)];

test('the anamorphic lens follows Blackmagic and shows a local documentary frame', () => {
  assert.deepEqual(scenes.map(scene => scene[1]), ['0', 'lens', '1', '2', '3', 'aerial', 'post']);
  assert(scenes[0][2].includes('Blackmagic Cinema Camera 6K'));
  const lens = scenes[1][2];
  assert.match(lens, /class="[^"]*\blens-frame\b[^"]*"/);
  assert(lens.includes('/media/sirui-kadraj.webp'));
  fileExists('/media/sirui-kadraj.webp');
  assert(!home.includes('/media/sirui-kadraj.mp4'));
  const clip=readFileSync('dist/media/sirui-kadraj.mp4');
  assert(clip.length>0 && clip.length<=350000);
  assert(clip.includes('avc1') && !clip.includes('soun'));
  assert(clip.indexOf('moov')>0 && clip.indexOf('moov')<clip.indexOf('mdat'));
  assert(read('assets/app.js').includes('sirui-kadraj.mp4'));
});

test('the lens opens to a contained 2.40:1 film on phones, tablets and desktops', () => {
  for (const [width,height] of [[320,568],[390,844],[568,320],[768,1024],[1280,720],[2560,1000]]) {
    const bounds = {width,height,startX:width*.64,startY:height*.44,size:Math.min(width*.8,height)};
    const small = lensGeometry(bounds,.22);
    const wide = lensGeometry(bounds,.56);
    assert(Math.abs(small.w/small.h - 1.5) < .001);
    assert(Math.abs(wide.w/wide.h - 2.4) < .001);
    assert(wide.w <= width*.92 && wide.h <= height*.52);
    assert(wide.left>0 && wide.top>0);
    let area = 0;
    for (let i=0;i<=100;i++) {
      const {left,top,w,h,imageX,imageW} = lensGeometry(bounds,i/100);
      assert(imageX <= left+.01 && imageX+imageW >= left+w-.01);
      assert(Math.abs(imageW/2.4-h)<.01 && w*h >= area-.01);
      area = w*h;
      if (i >= 55) {
        assert(Math.abs(w-imageW)<.01 && Math.abs(imageX-left)<.01);
        assert(Math.abs(2*left+w-width)+Math.abs(2*top+h-height)<.01);
        assert(Math.abs(w-wide.w)+Math.abs(h-wide.h)<.01);
      }
    }
  }
});

test('portrait SIRUI captions and play control fit above the lens story', () => {
  for (const [width,height,slotHeight,layout] of [
    [320,516,134,'screen'], [320,568,186,'tight'], [360,640,228,'tight'], [375,667,248,'tight'],
    [390,844,354,'stack'], [430,932,418,'stack'], [720,1024,499,'stack'],
    [768,1024,504,'stack'], [1024,1366,803,'stack']
  ]) {
    const slotTop = width>760 ? 182 : 72 + Math.max(38, height*.056) + 40;
    const startY = slotTop + slotHeight/2;
    const bounds = {width,height,startX:width/2,startY,size:width*.88,slotHeight};
    const wide = lensGeometry(bounds,1);
    assert.equal(wide.layout,layout);
    assert(Math.abs(wide.w / wide.h - 2.4) < .001);
    if (layout === 'screen') continue;
    assert(wide.top >= slotTop + (layout==='stack'?72:0));
    assert(wide.top + wide.h + 56 <= slotTop + slotHeight);
    const settled = lensGeometry(bounds,.55);
    assert.deepEqual(wide,settled);
    let last = lensGeometry(bounds,.22);
    for (let i=23; i<=55; i++) {
      const frame = lensGeometry(bounds,i/100);
      assert(frame.w >= last.w && Math.abs(frame.top-last.top)<4);
      last = frame;
    }
  }
});

test('the aerial scene sits between the gimbal and post, with a lightweight local image', () => {
  assert(scenes[4][2].includes('DJI RS 4 Pro'));
  assert(scenes[5][2].includes('DJI Mini 5 Pro'));
  assert.match(scenes[5][2], /src="\/images\/dji-mini-5-pro.webp"[^>]+loading="lazy" decoding="async"/);
  const picture = readFileSync('dist/images/dji-mini-5-pro.webp');
  assert.equal(picture.toString('ascii', 8, 12), 'WEBP');
  assert(picture.length < 100 * 1024);
  assert(scenes[6][2].includes('DaVinci Resolve Studio'));
  assert(pages.get(base + 'elazig-drone-cekimi/').includes('DJI Mini 5 Pro'));
});

test('lens, light and microphone use the current models, local images and matching features', () => {
  for (const [index, file, model, specs, limit] of [
    [1, 'sirui-venus-35mm.webp', 'SIRUI Venus 35 mm', ['T2.9', '1.6×'], 300000],
    [2, 'godox-lp600r-k2.webp', 'Godox LP600R K2', ['1.800–10.000 K'], 215000],
    [3, 'rode-ntg4-plus.webp', 'RØDE NTG4+', ['75 Hz'], 25000]
  ]) {
    const scene = scenes[index][2];
    const sheet = home.split('id="equipment-features-' + index + '"')[1].split('</dialog>')[0];
    const tag = scene.match(/<img\b[^>]*>/g)?.find(img => img.includes('src="/images/' + file + '"'));
    assert(tag && tag.includes('loading="lazy"') && tag.includes('decoding="async"'), file);
    assert(scene.includes(model) && sheet.includes(model), model);
    for (const spec of specs) assert(sheet.includes(spec), spec);
    const image = readFileSync('dist/images/' + file);
    assert.equal(image.toString('ascii', 8, 12), 'WEBP');
    assert(image.length > 0 && image.length < limit);
  }
  assert.doesNotMatch(home, /\/images\/(?:light|sound|hero-mic)\.webp/);
});

test('one equipment stage, seven numbered controls, one visible shot and a shared action bar', () => {
  const stage = home.match(/<section [^>]*id="production"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert(stage);
  assert.equal(stage.match(/class="equipment-stage"/g)?.length, 1);
  assert.equal(stage.match(/class="scene-actions"/g)?.length, 1);
  const shots = [...stage.matchAll(/<article class="equipment-panel [^"]+" id="(shot-\d+)" aria-hidden="(true|false)">/g)];
  assert.equal(shots.length, 7);
  assert.equal(stage.match(/aria-controls="shot-\d+"/g)?.length, shots.length);
  assert.equal(shots.filter(shot => shot[2] === 'false').length, 1);
  for (const [index, [,id]] of shots.entries()) {
    assert.equal(id, 'shot-' + index);
    assert(stage.includes('aria-controls="' + id + '" aria-label="0' + (index + 1) + ' '));
  }
  assert(stage.includes('class="compact-tools"'));
  assert(home.includes('Elazığ ve çevre illerde randevuyla çalışıyoruz.'));
});

test('all seven equipment sheets are labelled, dismissible and have three descriptions', () => {
  const panels = [...home.matchAll(/<dialog id="equipment-features-(\d+)" class="equipment-sheet"([^>]*)>([\s\S]*?)<\/dialog>/g)];
  assert.equal(panels.length, 7);
  for (const [i, [,index, attrs, panel]] of panels.entries()) {
    assert.equal(String(i), index);
    const title = 'equipment-features-' + index + '-title';
    assert(attrs.includes('aria-labelledby="' + title + '"'));
    assert(panel.includes('id="' + title + '"'));
    assert(panel.includes('aria-label="Özellikleri kapat"'));
    assert.equal(panel.match(/<dt>/g)?.length, 3);
    assert.equal(panel.match(/<dd>/g)?.length, 3);
  }
  assert.match(home, /aria-controls="equipment-features-0"/);
  assert.match(read('assets/style.css'), /prefers-reduced-motion:\s*no-preference/);
});

test('edge compatibility protects contact links and application integrity', () => {
  for (const [url, html] of pages) {
    assert.match(html, /<!--email_off--><a href="mailto:info@gammaproductions\.net">[\s\S]+?<\/a><!--\/email_off-->/, url);
  }
  assert.match(home, /<script data-cfasync="false" defer src="\/assets\/app\.js\?v=/);
  const { headers } = rule.action_parameters;
  assert.equal(headers['x-frame-options'].value, 'DENY');
  assert.equal(headers['x-content-type-options'].value, 'nosniff');
  assert.deepEqual(headers['content-security-policy'], {operation:'add', value:"frame-ancestors 'none'"});
  assert(rule.expression.includes('"/.well-known/"'));
  assert(rule.expression.includes('"/cdn-cgi/"'));
});

test('compact artwork and responsive preloads match local files', () => {
  assert.equal(home.match(/<link rel="preload" as="image"/g)?.length, 2);
  for (const [, choices, sizes] of home.matchAll(/imagesrcset="([^"]+)" imagesizes="([^"]+)"/gi)) {
    assert(home.toLowerCase().includes(('srcset="' + choices + '" sizes="' + sizes + '"').toLowerCase()));
    for (const choice of choices.split(', ')) fileExists(choice.split(' ')[0]);
  }
  const previews = services.filter(service => service.preview);
  assert.equal(previews.length, 3);
  for (const { image, preview } of [...previews, {image:'gamma-logo.webp',preview:'gamma-logo-144.webp'}, {image:'drone.webp',preview:'drone-400.webp'}]) {
    assert((home + read('assets/style.css')).includes('/images/' + preview));
    const bytes = name => statSync('dist/images/' + name).size;
    assert(bytes(preview) > 0 && bytes(preview) < bytes(image) / 2, preview);
  }
});

