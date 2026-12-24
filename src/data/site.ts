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

/** The work library. "tone" is the app's own colour, "on" is the text colour that reads well on it. */
export const apps = [
  { id: "rodi", icon: "/clients/rodi.svg", tone: "#fe971a", on: "#04070c", store: "https://play.google.com/store/apps/details?id=com.cybirx.rodi" },
  { id: "roxcab", icon: "/clients/roxcab.svg", tone: "#c52c56", on: "#ffffff" },
  { id: "bzaar", icon: "/clients/bzaar.svg", tone: "#005c4f", on: "#ffffff" },
  { id: "business", icon: "/clients/rodi-business.svg", tone: "#e2eefc", on: "#04070c", store: "https://play.google.com/store/apps/details?id=com.cybirx.rodibarber" },
  { id: "driver", icon: "/clients/roxcab-driver.svg", tone: "#2cc55c", on: "#04070c" },
] as const;
