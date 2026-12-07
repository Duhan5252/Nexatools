# NexaTools

A responsive online-tools website starter built with Next.js, React and TypeScript. The first release includes 25 browser-side tools.

## Requirements

- Node.js 20.9 or later
- npm

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Production build

```bash
npm run build
npm start
```

## Deploy

1. Create a GitHub repository and push this project.
2. Import the repository into Vercel.
3. Deploy with the default Next.js settings.
4. Add your own domain in Vercel project settings and configure its DNS records.

## Important launch checklist

- Replace `example.com` in `app/layout.tsx` and `hello@example.com` in `app/page.tsx`.
- Add a real privacy policy, terms, contact details and cookie/ad disclosures as applicable.
- Test every tool on current desktop and mobile browsers.
- Add automated tests, error monitoring, analytics with appropriate consent, and accessibility checks.
- Configure a custom domain and production metadata.
- Review Vercel plan limits and applicable privacy/legal obligations before public launch.

## Current limitations

This is a working first-release foundation, not a fully audited enterprise product. The image color picker currently samples the center pixel. Image resizing uses the requested width and height and does not preserve aspect ratio automatically. Some browser APIs (clipboard, crypto and canvas export) require a secure context such as localhost or HTTPS. PDF, Office-document, OCR, AI and server-side video processing are intentionally not included in this low-cost first release.
