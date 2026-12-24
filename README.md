# Cybirx website

The website of Cybirx, a software development company. It is built with [Astro](https://astro.build), runs on [Cloudflare](https://developers.cloudflare.com/workers/), and comes in English and Arabic, each with a light and a dark theme.

## Run it

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # writes the finished site to dist/
npm run preview   # serves dist/ with the order form working, at http://localhost:8787
npm run check     # type check
npm run deploy    # builds the site and publishes it on Cloudflare
```

The pages are static files. Only the order form needs a server, so it does not send under `npm run dev`. Under `npm run preview` it does everything except send real email: the email is written to a file, and its path is printed in the terminal.

## Put it online

Do this once, from a computer that has the Arabic font files in `src/fonts/` (see below). Publishing from GitHub would leave the font out.

1. Add cybirx.com to a free Cloudflare account. **Before changing the nameservers, check that every DNS record was copied, above all the MX and TXT records for support@cybirx.com.** Without them that inbox stops receiving mail.
2. In Cloudflare, open Compute > Email Service > Email Sending and onboard cybirx.com. This lets the site send from `requests@cybirx.com`.
3. Open Email Routing > Destination Addresses next to it, add the inbox that should get the requests, and press the link in the confirmation email. The free plan sends only to confirmed addresses. Do not turn on Email Routing for cybirx.com itself, because that replaces the MX records.
4. Run `npx wrangler login`, then `npm run deploy`. The first run creates the database and writes its `database_id` into `wrangler.jsonc`. Commit that change.
5. Open the workers.dev address it prints and send a test request in each language.
6. Move the domain from the old site: add this to `wrangler.jsonc` and run `npm run deploy` again.

   ```jsonc
   "routes": [{ "pattern": "cybirx.com", "custom_domain": true }]
   ```

Requests go to the email address in `src/data/site.ts`. To use another inbox without showing it in this public repository, run `npx wrangler secret put REQUEST_INBOX`.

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
- **Prices:** count up or down when the project size changes (`src/count.ts`), and change at once for visitors who prefer reduced motion.
- **Numbers:** always monospaced. The "Digits" font in `global.css` contains only 0 to 9 and comes first in every font list.
- **Order form:** `worker/index.ts` saves each request in the database, then emails it in the language of the form. Replying to that email answers the client. If an email fails, it is sent again every 15 minutes until it goes out. If the request itself cannot be sent, the client gets a WhatsApp link with everything they wrote.
- **Questions on the form:** the choices are in `src/data/site.ts`, their words in `order` in `src/i18n/en.ts` and `ar.ts`, and the order of the answers in `src/request.ts`.
- **Seeing saved requests:** in Cloudflare, open the `cybirx-requests` database and its `requests` table. A row with no `emailed_at` has not been emailed yet.
- **Spam:** each address can send 5 requests a minute, and a hidden field catches programs that fill in everything. If spam still gets through, add Cloudflare Turnstile.
- **Work library:** `src/components/Library.astro`. Three phones stay in place while the apps' pages slide through them, and the background opens out in the app's own colour. The line around the chosen icon shows the time left, 6 seconds for each app. It starts when the visitor reaches it. There is a pause button, and visitors can press an icon, use the arrow keys or swipe.
- **Adding an app to the library:** add it to `apps` in `src/data/site.ts` with its colour, add its words to `library` in `src/i18n/en.ts` and `ar.ts`, put its icon in `public/clients/` and three pages in both languages in `public/work/` (660 × 1434 WebP, the whole screen with the status bar).
- **App pages:** rendered from the apps' own code with sample data, on a 440 × 956 pt screen. The street map in RoxCab and RoxDriver is a drawing, because the live map needs a key.
- **The phone:** `public/iphone-18-pro-max.svg`, drawn to Apple's published size and screen for the iPhone 18 Pro Max. The size of the Dynamic Island is an estimate.
- **Opening scene:** the three screens on the floor are drawings in `src/components/Mock*.astro`, with sample data. The scene lies flat for visitors who prefer reduced motion and for browsers without JavaScript.

## Still to fill in

- Store links for RoxCab, RoxDriver and Bzaar (`store` in `src/data/site.ts`).
