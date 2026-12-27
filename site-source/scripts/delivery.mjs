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
    "worker-src 'none'",
    "manifest-src 'none'",
    "script-src " + (interactive ? "'self'" : "'none'"),
    "script-src-attr 'none'",
    "style-src 'self'",
    "style-src-attr 'none'",
    "font-src 'self'",
    "img-src 'self'",
    "media-src " + (interactive ? "'self'" : "'none'"),
    "connect-src 'none'",
    'upgrade-insecure-requests'
  ].join('; ');
  const meta = '<meta http-equiv="Content-Security-Policy" content="' + policy + '">' +
    '<meta name="referrer" content="same-origin">';
  const secured = html.replace(/<meta charset="utf-8"\s*\/?>/i, tag => tag + meta);
  if (secured === html) throw Error('Missing charset before policy');
  // Integrity covers the exact bytes served, including line endings.
  // Preserve strict script integrity and readable contact links when proxied.
  const direct = secured
    .replace(/<a href="mailto:[^"]+"[^>]*>[\s\S]*?<\/a>/g, "<!--email_off-->$&<!--/email_off-->")
    .replace('<script defer src="', '<script data-cfasync="false" defer src="');
  return direct.replace(/<(?:script data-cfasync="false" defer src|link rel="stylesheet" href)="(\/assets\/[\w.-]+)(?:\?[^"]*)?"/g,
    (start, file) => {
      const digest = createHash('sha384').update(readFileSync('dist' + file)).digest('base64');
      return start + ' integrity="sha384-' + digest + '"';
    });
}
