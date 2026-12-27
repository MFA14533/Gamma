# Gamma Productions

Website: https://gammaproductions.net (www.gammaproductions.net redirects to the configured domain).

The repository root contains the pre-rendered static website for the existing GitHub Pages branch deployment. CNAME is preserved. Source code is in `site-source/`.

## Update with Node 24

```sh
cd site-source
npm ci --ignore-scripts
npm audit
npm run lint
npm run build
npm test
node scripts/export-pages.mjs
```

Commit the source, HTML and generated assets together. The production build adds a content security policy and SHA-384 integrity checks to the exported pages. Preserve the exact bytes of generated files when publishing. The form stays disabled until React is ready. A direct WhatsApp link remains available if the bundle fails to load. No secret keys are required. The contact form prepares a WhatsApp message; visitors send it themselves.

The decorative opening animation is restricted to the opening hero, moves at most 12px horizontally and 24px vertically, and is hidden on mobile and reduced-motion settings. DJI Mini 5 Pro has a separate equipment entry and links to the drone service. Imagery labeled representative is not a client project.

The export command checks the domain, file inventory and release tests before copying. Run npm run preview:portable after building to preview the production files locally. Use Node 24.2 or newer in the Node 24 series. The embedded project form remains disabled until opened as a top-level page. The local preview headers are not deployed as GitHub Pages response headers.

## Cloudflare compatibility

The preview reads the five response headers from [the Cloudflare rule](site-source/scripts/cloudflare-headers.json). Publishing the website alone does not activate that rule. It is a single rule for the zone's `http_response_headers_transform` phase. Preserve existing rules. Its additional CSP restricts embedding and leaves the page-specific policies in place.

1. Keep Pages, its CNAME file and HTTPS enabled. Before changing nameservers, compare the entire authoritative DNS zone with the import, including verification, MX, SPF, DKIM, DMARC, CAA and any DNSSEC delegation. Preserve all mail records and leave mail hostnames unproxied. Retain the original zone during migration.
2. Start with DNS-only web records. Check the active zone, edge certificate and valid origin certificates for both web names. Select Full (strict) before proxying web traffic. Keep the standard cache key including the version query. Avoid HTML caching, JS rewriting and email obfuscation. The bundle and styles must match their integrity hashes.
3. Apply the response header rule to the two web names. Confirm the canonical redirect, headers, seven pages, media playback, contact form and mobile equipment sheets. Keep validation paths accessible. Recheck origin certificate renewal. If the proxy changes application behavior, revert the affected web records to DNS only while retaining the Pages origin.

See [zone setup](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/), [Full (strict)](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/full-strict/) and [response header transforms](https://developers.cloudflare.com/rules/transform/response-header-modification/).
