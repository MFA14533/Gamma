import { preview } from 'vite';
import { releaseFiles } from './public-files.mjs';

// Serve only a complete production build, on loopback, with range requests for films.
releaseFiles('public', 'dist');
const server = await preview({
  appType: 'mpa',
  preview: { host: '127.0.0.1', port: 5173, strictPort: true, cors: false,
    headers: { 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' }
  }
});
server.printUrls();
