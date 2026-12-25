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
- **Changing language:** the words move out to the right and come back as Arabic, or out to the left and come back as English (`src/components/LanguageChange.astro`). The visitor keeps their place on the page, the app they picked in the library and the project size. The header keeps the same order in both languages.
- **Buttons:** violet, brighter on the dark theme. The colours are the `--btn` values in `global.css`.
- **The X:** `src/components/Mark.astro` follows the original artwork, black on the white theme and white on the dark theme.
- **Corners:** 100% smooth, as in Figma. Every radius in the styles is written `calc(24px * var(--smooth))` and gets its shape from `corner-shape` in `global.css`. The sample screens use `src/components/Box.astro`, which draws the same curve. Older browsers show the plain radius.
- **Prices:** count up or down when the project size changes (`src/count.ts`), and change at once for visitors who prefer reduced motion.
- **Numbers:** always monospaced. The "Digits" font in `global.css` contains only 0 to 9 and comes first in every font list.
- **Order form:** opens WhatsApp or the visitor's email app with the request written out. Nothing is stored on a server.
- **Opening:** when a visitor arrives, the title rises and the three screens come down onto the floor, once (`.opening` in `src/components/Hero.astro`). It does not play again after a change of language.
- **The blueprint:** `src/blueprint.ts` draws the background of the first section: a software system taken apart into six layers, which open one after the other. The names of the layers are under `blueprint` in `src/i18n/en.ts` and `ar.ts`, and its colours are `--plan-line` and `--plan-deep` in `Hero.astro`. It draws less often on slow computers and stands still for visitors who prefer reduced motion.
- **The ribbed glass:** `src/glass.ts` draws the moving background of the closing box. The ribs run along the arms of the X and travel outwards, and violet light moves behind them and follows the mouse. The light stays low behind the words. Its colours are the `--glass` and `--closing` values in `global.css`. It stands still for visitors who prefer reduced motion and on computers that cannot keep up, and it is left out where there is no WebGL.
- **While scrolling:** the "What we deliver" sheet comes up over the request, and the steps of "How we work" light up one by one. Browsers without scroll animations show both as they end.
- **Work library:** `src/components/Library.astro`. Every app has its own three phones. For the next app, the phones on show leave whole and the next three follow them in: upwards on a computer, sideways on a phone. The line around the chosen icon starts at the top middle and shows the time left, 7 seconds for each app. It starts when the visitor reaches it. There is a pause button, and visitors can press an icon, use the arrow keys or swipe.
- **The colours behind the library:** `src/flow.ts` draws five colours of the app that drift and blend (`speed` sets how fast), and brings in the next app's from the side its phones come from. Browsers without WebGL show a still version.
- **Adding an app to the library:** add it to `apps` in `src/data/site.ts` with five colours from its theme, add its words to `library` in `src/i18n/en.ts` and `ar.ts`, put its icon in `public/clients/`, its logo in `src/logos/<id>.svg` (paths with the class `mark` are white, `word` takes the colour of the text) and three pages in both languages in `public/work/` (660 × 1434 WebP, the whole screen with the status bar).
- **App pages:** rendered from the apps' own code with sample data, on a 440 × 956 pt screen. The street map in RoxCab and RoxDriver is a drawing, because the live map needs a key. The barber photos in Rodi and Rodi Business are free stock photos under the [Unsplash License](https://unsplash.com/license), not Rodi's own work: [1](https://unsplash.com/photos/4k60yfGy7fU), [2](https://unsplash.com/photos/MRCdF3qUbp0), [3](https://unsplash.com/photos/T_gTN3Po9RQ), [4](https://unsplash.com/photos/tgPrIYnW3g4), [5](https://unsplash.com/photos/wE-GAKR9WaY), [6](https://unsplash.com/photos/iGf2nAz7QZg), [7](https://unsplash.com/photos/5st86wYikQQ), [8](https://unsplash.com/photos/CMt1rgM5Y0I), [9](https://unsplash.com/photos/8esvJeVUdes), [10](https://unsplash.com/photos/xO8OpsasyZA), [11](https://unsplash.com/photos/yG0Z9OwXWks), [12](https://unsplash.com/photos/PDDvMlScofU), [13](https://unsplash.com/photos/V3NNg858vkA), [14](https://unsplash.com/photos/oQspbwv1fmo), [15](https://unsplash.com/photos/-sRVfY0f2d8), [16](https://unsplash.com/photos/YDOc9F6HUFA), [17](https://unsplash.com/photos/g5A9gO59ERU), [18](https://unsplash.com/photos/8HkPnJhC5Ic).
- **The phone:** `public/iphone-18-pro-max.svg`, drawn to Apple's published size and screen for the iPhone 18 Pro Max. The size of the Dynamic Island is an estimate.
- **The sample phone:** `src/components/IPhone.astro` puts a screen inside the same iPhone, with Apple's status bar. The time and the Apple Pay sheet use Apple's own font on Apple devices and a small part of Inter elsewhere (`src/fonts/phone-*.woff2`).
- **Apple Pay:** `src/components/ApplePay.astro` shows a payment on the phone of the opening scene, every 13 seconds. The sheet follows [Apple's picture](https://developer.apple.com/apple-pay/whats-new/) of it in iOS 27. Visitors who prefer reduced motion see it open and still.
- **Opening scene:** the three screens on the floor are drawings in `src/components/Mock*.astro`, with sample data for one travel company: booking 1042 is the same in the code, the app and the dashboard. The services section uses the app and the dashboard too, beside a sample website. The scene lies flat for visitors who prefer reduced motion and for browsers without JavaScript.

## Still to fill in

- Store links for RoxCab, RoxDriver and Bzaar (`store` in `src/data/site.ts`).
