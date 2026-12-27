import { preview } from 'vite';
import { releaseFiles } from './public-files.mjs';
import rule from './cloudflare-headers.json' with { type: 'json' };

// Serve only a complete production build, on loopback, with range requests for films.
releaseFiles('public', 'dist');
// Rehearse the edge policy on localhost. Deployment to Cloudflare is separate.
const previewHeaders = Object.fromEntries(Object.entries(rule.action_parameters.headers)
  .map(([name, header]) => [name, header.value]));
const server = await preview({
  appType: 'mpa',
  preview: { host: '127.0.0.1', port: 5173, strictPort: true, cors: false,
    headers: { ...previewHeaders, 'Cache-Control': 'no-store' }
  }
});
server.printUrls();
