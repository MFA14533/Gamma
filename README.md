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
