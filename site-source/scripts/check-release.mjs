// Run with Node 24 after the production build. No network requests or customer data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { buildInquiryUrl, quickQuoteUrl } from '../src/data/inquiry.ts';
import { services } from '../src/data/services.ts';
import { clients, films } from '../src/data/portfolio.ts';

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
    const assets=[...html.matchAll(/<(?:script defer src|link rel="stylesheet" href)="(\/assets\/[\w.-]+)\?[^"]+" integrity="sha384-([^"]+)"/g)];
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
    if (interactive) assert.match(code, /<script defer src="\/assets\/app\.js\?v=[a-f0-9]{12}" integrity="sha384-[a-zA-Z0-9+/]{64}"><\/script>/);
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

test('the aerial scene sits between the gimbal and post, with a lightweight local image', () => {
  const scenes = [...home.matchAll(/<article class="equipment-panel scene-([\w-]+)"[^>]*>([\s\S]*?)<\/article>/g)];
  assert.deepEqual(scenes.map(scene => scene[1]), ['0', '1', '2', '3', 'aerial', 'post']);
  assert(scenes[3][2].includes('DJI RS 4 Pro'));
  assert(scenes[4][2].includes('DJI Mini 5 Pro'));
  assert.match(scenes[4][2], /src="\/images\/dji-mini-5-pro.webp"[^>]+loading="lazy" decoding="async"/);
  const picture = readFileSync('dist/images/dji-mini-5-pro.webp');
  assert.equal(picture.toString('ascii', 8, 12), 'WEBP');
  assert(picture.length < 100 * 1024);
  assert(scenes[5][2].includes('DaVinci Resolve Studio'));
  assert(pages.get(base + 'elazig-drone-cekimi/').includes('DJI Mini 5 Pro'));
});

