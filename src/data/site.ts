// Facts that are the same in every language: contacts, prices and client apps.
// The words live in src/i18n/en.ts and src/i18n/ar.ts.

export const contact = {
  email: "support@cybirx.com",
  phone: "+966 57 057 5269",
  phoneHref: "tel:+966570575269",
  whatsapp: "https://wa.me/966570575269",
};

export const socials = [
  { name: "X", href: "https://x.com/Cybirx" },
  { name: "Instagram", href: "https://www.instagram.com/cybirx/" },
  { name: "YouTube", href: "https://www.youtube.com/@Cybirx" },
  { name: "Facebook", href: "https://www.facebook.com/Cybirx" },
];

export const tierIds = ["store", "business"] as const;
export type Tier = (typeof tierIds)[number];

export const packageIds = ["website", "website-apps", "apps"] as const;
export type PackageId = (typeof packageIds)[number];

export const prices: Record<PackageId, Record<Tier, number>> = {
  website: { store: 4999, business: 9999 },
  "website-apps": { store: 12999, business: 31999 },
  apps: { store: 9999, business: 24999 },
};
export const popular: PackageId = "website-apps";

export const formatPrice = (n: number) => `$${n.toLocaleString("en-US")}`;

/**
 * The work library. "colours" come from the app's own theme and move behind its phones: the main colour, three
 * more to blend with it (the third is often behind the logo), and a glow that stays behind the phones. Text in
 * "on" has to read well on the first four.
 * "pages" are pictures in public/work, one per language: rodi-home-en.webp. The first goes in the middle phone.
 * The logo beside the phones is src/logos/<id>.svg.
 */
export const apps = [
  { id: "rodi", icon: "/clients/rodi.svg", colours: ["#fa8d10", "#ffb636", "#f8602c", "#f27fa9", "#ffe0a3"], on: "#04070c", pages: ["rodi-home", "rodi-profile", "rodi-explore"], store: "https://play.google.com/store/apps/details?id=com.cybirx.rodi" },
  { id: "roxcab", icon: "/clients/roxcab.svg", colours: ["#1fb553", "#63d45c", "#0b9671", "#a6e24c", "#dcfbd0"], on: "#04070c", pages: ["roxcab-review", "roxcab-ride", "roxcab-history"] },
  { id: "business", icon: "/clients/rodi-business.svg", colours: ["#0a0a0a", "#1b2230", "#3a4a63", "#14161b", "#8ea6c9"], on: "#ffffff", pages: ["rodi-business-work", "rodi-business-home", "rodi-business-services"], store: "https://play.google.com/store/apps/details?id=com.cybirx.rodibarber" },
  { id: "driver", icon: "/clients/roxdriver.svg", colours: ["#c62c57", "#7d1240", "#2b4acb", "#5b1c6e", "#ff8aa5"], on: "#ffffff", pages: ["roxdriver-offer", "roxdriver-earnings", "roxdriver-wallet"] },
  { id: "bzaar", icon: "/clients/bzaar.svg", colours: ["#005c4e", "#003f37", "#0a735a", "#2a6e3a", "#4fbd97"], on: "#ffffff", pages: ["bzaar-home", "bzaar-product", "bzaar-categories"] },
] as const;
