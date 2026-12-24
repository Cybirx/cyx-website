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
| Prices, phone number, email, social links, client apps | `src/data/site.ts` |
| Every word on the site, English | `src/i18n/en.ts` |
| Every word on the site, Arabic | `src/i18n/ar.ts` |
| Colours, fonts and shadows for both themes | `src/styles/global.css` |

A price is written once and appears in both languages. The two language files have the same shape, and `npm run check` fails if one of them is missing something.

## The Arabic font

The Arabic pages are designed for Thmanyah Sans. Its licence allows use on a website but does not allow its files to be shared, so they are **not in this repository**. Without them the Arabic pages fall back to IBM Plex Sans Arabic.

To build with the font, download it from [font.thmanyah.com](https://font.thmanyah.com) and copy these three files into `src/fonts/`:

- `thmanyahsans-Light.otf`
- `thmanyahsans-Regular.otf`
- `thmanyahsans-Medium.otf`

Git ignores them there. The build packs them into `/ar/fonts.css`, which only the Arabic pages load.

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
- **Changing theme:** the new theme spreads out from the button in the header.
- **Changing language:** the letters slide away one by one and the letters of the new language slide in (`src/components/LanguageChange.astro`). `src/letters.ts` takes the text apart and keeps Arabic letters joined while they move. The visitor keeps their place on the page, and the header keeps the same order in both languages.
- **Buttons:** violet, brighter on the dark theme. The colours are the `--btn` values in `global.css`.
- **The X:** `src/components/Mark.astro` follows the original artwork, black on the white theme and white on the dark theme.
- **Prices:** count up or down when the project size changes (`src/count.ts`), and change at once for visitors who prefer reduced motion.
- **Numbers:** always monospaced. The "Digits" font in `global.css` contains only 0 to 9 and comes first in every font list.
- **Order form:** opens WhatsApp or the visitor's email app with the request written out. Nothing is stored on a server.
- **Work library:** one panel per app in `src/components/Library.astro`, moving in a loop. It starts when the visitor reaches it, has a pause button, and can be dragged. The pages in the phones are drawings in `src/components/screens/`.
- **Opening scene:** the three screens on the floor are drawings in `src/components/Mock*.astro`, with sample data. The scene lies flat for visitors who prefer reduced motion and for browsers without JavaScript.

## Still to fill in

- The pages of RoxCab, RoxCab Driver and Bzaar are samples. Redraw them from screenshots of the real apps. Rodi and Rodi Business follow their Google Play listings.
