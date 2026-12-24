# cyx-website

The Cybirx website. Built with [Astro](https://astro.build); the output is plain static files.

```sh
npm install
npm run dev      # local preview at http://localhost:4321
npm run build    # writes the site to dist/
npm run check    # type check
```

## Where things are

- `src/data/site.ts`: packages, prices, contacts, client quotes and questions. Edit this file to change what clients read.
- `src/pages/`: home, `request-order` and the "not found" page.
- `src/components/Hero.astro`: the headline and the 3D floor scene.
- `public/clients/`: client logos.

## Sending a client to the packages

- `/#packages` opens the packages.
- `/?size=business#packages` opens them with Business prices showing.
- `/request-order/?package=website-apps&size=business` opens the form with that package chosen. Package names in links: `website`, `website-apps`, `apps`.

## The request form

The form has no server. It checks the fields, then opens WhatsApp or the visitor's email app with the request written out, and the visitor presses send there.
