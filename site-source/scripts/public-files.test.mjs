import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { services } from '../src/data/services.ts';
import { checkDomain, copyFiles, releaseFiles } from './public-files.mjs';
import { readShowreel } from './showreel.mjs';

function fixture(t) {
  const temp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), 'gamma-files-'));
  t.after(() => temp.remove());
  const source = path.join(temp.path, 'public');
  const dist = path.join(temp.path, 'dist');
  fs.mkdirSync(source);
  fs.mkdirSync(dist);
  return { source, dist };
}
function file(root, name, contents = 'test') {
  const target = path.join(root, name);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, contents);
}

test('only public assets plus the generated service pages and bundles are exported', t => {
  const { source, dist } = fixture(t);
  const image = 'images/dji-mini-5-pro.webp';
  file(source, image);
  copyFiles(source, dist, releaseFiles(source, dist, false));
  assert.throws(() => releaseFiles(source, dist), /Missing release file/);
  const assets = ['index.html', 'assets/app.js', 'assets/style.css', 'assets/service.css'];
  for (const asset of assets) file(dist, asset);
  for (const { slug } of services) file(dist, slug + '/index.html');
  assert(releaseFiles(source, dist).has(image));
  file(dist, 'images/stale.webp');
  assert.throws(() => releaseFiles(source, dist), /Unexpected release entry/);
  assert.throws(() => releaseFiles(source, dist, false), /Unexpected release entry/);
});

test('showreel stays hidden without a video and only uses available local assets', t => {
  const { source, dist } = fixture(t);
  const base = 'media/gamma-showreel';
  assert.equal(readShowreel(source), null);
  file(source, base + '.webp');
  file(source, base + '.tr.vtt');
  file(source, base + '.mp4', '');
  assert.equal(readShowreel(source), null);
  file(source, base + '.mp4');
  copyFiles(source, dist, releaseFiles(source, dist, false));
  assert.deepEqual(readShowreel(dist), {
    url: '/' + base + '.mp4', poster: '/' + base + '.webp', captions: '/' + base + '.tr.vtt'
  });
  const videoOnly = fixture(t).source;
  file(videoOnly, base + '.mp4');
  assert.deepEqual(readShowreel(videoOnly), { url: '/' + base + '.mp4' });
});

test('unapproved files stop the build before copying', t => {
  for (const name of ['.env', 'images/.private.webp', 'media/note.txt', 'assets/app.js', 'images/file.js.map']) {
    const { source, dist } = fixture(t);
    file(source, name);
    assert.throws(() => releaseFiles(source, dist, false), /Unexpected release entry/);
    assert.deepEqual(fs.readdirSync(dist), []);
  }
});

test('linked source and destination folders stop the entire copy', t => {
  const { source, dist } = fixture(t);
  file(source, 'robots.txt');
  file(source, 'images/example.webp');
  const assets = releaseFiles(source, dist, false);
  // Simulate lstat for a directory link without needing Windows link privileges.
  const linked = path.join(dist, 'images');
  fs.mkdirSync(linked);
  const lstat = fs.lstatSync;
  t.mock.method(fs, 'lstatSync', (target, options) => target === linked
    ? { isSymbolicLink: () => true, isDirectory: () => false, isFile: () => false }
    : lstat(target, options));
  assert.throws(() => copyFiles(source, dist, assets), /Unsafe release entry/);
  assert.equal(fs.existsSync(path.join(dist, 'robots.txt')), false);
  assert.throws(() => releaseFiles(dist, source, false), /Unsafe release entry/);
});

test('export requires the Gamma domain', t => {
  const { source } = fixture(t);
  file(source, 'CNAME', 'example.com');
  assert.throws(() => checkDomain(source), /Unexpected GitHub Pages domain/);
  file(source, 'CNAME', 'gammaproductions.net\n');
  checkDomain(source);
});
