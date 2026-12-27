import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

// Pages serves static HTML. Put the policy before the first resource request.
export function protectPage(html, interactive = false) {
  const policy = [
    "default-src 'none'",
    "base-uri 'none'",
    "object-src 'none'",
    "form-action 'none'",
    "frame-src 'none'",
    "script-src " + (interactive ? "'self'" : "'none'"),
    "script-src-attr 'none'",
    "style-src 'self'",
    "font-src 'self'",
    "img-src 'self'",
    "media-src 'self'",
    "connect-src 'self'",
    'upgrade-insecure-requests'
  ].join('; ');
  const meta = '<meta http-equiv="Content-Security-Policy" content="' + policy + '">' +
    '<meta name="referrer" content="same-origin">';
  const secured = html.replace(/<meta charset="utf-8"\s*\/?>/i, tag => tag + meta);
  if (secured === html) throw Error('Missing charset before policy');
  // Integrity covers the exact bytes served, including line endings.
  return secured.replace(/<(?:script defer src|link rel="stylesheet" href)="(\/assets\/[\w.-]+)(?:\?[^"]*)?"/g,
    (start, file) => {
      const digest = createHash('sha384').update(readFileSync('dist' + file)).digest('base64');
      return start + ' integrity="sha384-' + digest + '"';
    });
}
