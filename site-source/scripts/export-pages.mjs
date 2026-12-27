import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { checkDomain, copyFiles, releaseFiles } from './public-files.mjs';

const root = path.resolve('..');
checkDomain(root);
const files = releaseFiles('public', 'dist');
execFileSync(process.execPath, ['--test', 'scripts/check-release.mjs', 'scripts/public-files.test.mjs'], { stdio: 'inherit' });
copyFiles('dist', root, files);
console.log('Verified build copied to GitHub Pages root.');
