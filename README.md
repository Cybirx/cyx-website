# Cybirx website

The website of Cybirx, a software development company. It is built with [Astro](https://astro.build), outputs static files, and comes in English and Arabic, each with a light and a dark theme.

## Run it

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # writes the finished site to dist/
npm run preview   # serves dist/ locally
npm run check     # type check
```

`dist/` can be hosted anywhere that serves static files.

## Change the content

| What | Where |
| --- | --- |
| Prices, phone number, email, social links | `src/data/site.ts` |
| Every word on the site, English | `src/i18n/en.ts` |
| Every word on the site, Arabic | `src/i18n/ar.ts` |
| Colours, fonts and shadows for both themes | `src/styles/global.css` |

A price is written once and appears in both languages. The two language files have the same shape, and `npm run check` fails if one of them is missing something.

## Pages

| Page | English | Arabic |
| --- | --- | --- |
| Home | `/` | `/ar/` |
| Services | `/services/` | `/ar/services/` |
| Order form | `/request-order/` | `/ar/request-order/` |

Files in `src/pages` only set the address. The page itself is in `src/views`, shared by both languages.

Two links are useful to send to a client:

- `/?size=business#packages` opens the packages on the Business prices.
- `/request-order/?package=website-apps&size=business` opens the form with that package already chosen. Packages are `website`, `website-apps` and `apps`. Sizes are `store` and `business`.

## How things work

- **Theme:** follows the visitor's device until they press the button in the header, then remembers their choice.
- **Numbers:** always monospaced. The "Digits" font in `global.css` contains only 0 to 9 and comes first in every font list.
- **Order form:** opens WhatsApp or the visitor's email app with the request written out. Nothing is stored on a server.
- **Opening scene:** the three screens on the floor are drawings in `src/components/Mock*.astro`, with sample data. The scene lies flat for visitors who prefer reduced motion and for browsers without JavaScript.

## Still to fill in

- The name of the client with the green wave logo (`src/components/Clients.astro`).
