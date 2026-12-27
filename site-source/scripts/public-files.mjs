import fs from 'node:fs';
import path from 'node:path';
import { services } from '../src/data/services.ts';

const rootFiles = new Set(['robots.txt', 'sitemap.xml', 'favicon.png', 'gama productions red.png', 'equipment-sources.txt']);
const publicDirs = new Set(['fonts', 'images', 'images/clients', 'images/filmler', 'media']);
const generated = new Set(['index.html', 'assets/app.js', 'assets/style.css', 'assets/service.css']);
const buildDirs = new Set([...publicDirs, 'assets']);
for (const { slug } of services) {
  if (!/^elazig-[a-z-]+$/.test(slug)) throw Error('Unexpected service path');
  generated.add(slug + '/index.html');
  buildDirs.add(slug);
}

function publicAsset(file) {
  return rootFiles.has(file)
    || /^fonts\/font-\d+\.(ttf|woff2)$/.test(file)
    || /^images\/(?:(clients|filmler)\/)?[a-z0-9-]+\.(webp|jpg|png)$/.test(file)
    || /^media\/[a-z0-9-]+\.(webp|mp4|(?:[a-z]{2}\.)?vtt)$/.test(file);
}

// Inspect links themselves. A linked folder must never become a copy source or target.
function checkEntry(file, directory, optional = false) {
  const stat = fs.lstatSync(file, { throwIfNoEntry: !optional });
  if (!stat) return false;
  if (directory ? !stat.isDirectory() : !stat.isFile() || stat.nlink !== 1) {
    throw Error('Unsafe release entry: ' + file);
  }
  return true;
}

function inventory(root, directories, allowed) {
  checkEntry(root, true);
  const files = new Set();
  function visit(prefix) {
    for (const name of fs.readdirSync(path.join(root, prefix))) {
      const file = prefix + name;
      const isDir = directories.has(file);
      if (!isDir && !allowed(file)) throw Error('Unexpected release entry: ' + file);
      checkEntry(path.join(root, file), isDir);
      if (isDir) visit(file + '/');
      else files.add(file);
    }
  }
  visit('');
  return files;
}

// Reuse a build directory only when every file will be overwritten by this build.
export function releaseFiles(source, dist, complete = true) {
  const assets = inventory(source, publicDirs, publicAsset);
  const expected = new Set([...assets, ...generated]);
  if (checkEntry(dist, true, !complete)) {
    const built = inventory(dist, buildDirs, file => expected.has(file));
    if (complete) {
      for (const file of expected) {
        if (!built.has(file)) throw Error('Missing release file: ' + file);
      }
    }
  }
  return complete ? expected : assets;
}

export function checkDomain(root) {
  const file = path.join(root, 'CNAME');
  checkEntry(file, false);
  if (fs.readFileSync(file, 'utf8').trim() !== 'gammaproductions.net') {
    throw Error('Unexpected GitHub Pages domain');
  }
}

export function copyFiles(source, destination, files) {
  // Validate the entire destination before replacing even the first file.
  checkEntry(destination, true, true);
  for (const file of files) {
    let current = destination;
    const parts = file.split('/');
    for (const part of parts.slice(0, -1)) {
      current = path.join(current, part);
      checkEntry(current, true, true);
    }
    checkEntry(path.join(destination, file), false, true);
  }
  for (const file of files) {
    const target = path.join(destination, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(path.join(source, file), target);
  }
}
