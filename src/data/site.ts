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

/** What a client can tick on the order form. Their names are in "order" in the language files. */
export const needIds = ["payments", "accounts", "bookings", "cart", "maps", "chat"] as const;
export type NeedId = (typeof needIds)[number];
export const languageIds = ["ar", "en"] as const;
export type LanguageId = (typeof languageIds)[number];

export const formatPrice = (n: number) => `$${n.toLocaleString("en-US")}`;

/**
 * The work library. "tone" is the app's own theme colour, "on" the text colour that reads well on it.
 * "pages" are pictures in public/work, one per language: rodi-home-en.webp. The first goes in the middle phone.
 */
export const apps = [
  { id: "rodi", icon: "/clients/rodi.svg", tone: "#fe971a", on: "#04070c", pages: ["rodi-home", "rodi-profile", "rodi-explore"], store: "https://play.google.com/store/apps/details?id=com.cybirx.rodi" },
  { id: "roxcab", icon: "/clients/roxcab.svg", tone: "#2cc65d", on: "#04070c", pages: ["roxcab-review", "roxcab-ride", "roxcab-history"] },
  { id: "business", icon: "/clients/rodi-business.svg", tone: "#0a0a0a", on: "#ffffff", pages: ["rodi-business-work", "rodi-business-home", "rodi-business-services"], store: "https://play.google.com/store/apps/details?id=com.cybirx.rodibarber" },
  { id: "driver", icon: "/clients/roxdriver.svg", tone: "#c62c57", on: "#ffffff", pages: ["roxdriver-offer", "roxdriver-earnings", "roxdriver-wallet"] },
  { id: "bzaar", icon: "/clients/bzaar.svg", tone: "#005c4e", on: "#ffffff", pages: ["bzaar-home", "bzaar-product", "bzaar-categories"] },
] as const;
