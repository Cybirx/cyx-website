// Facts that are the same in every language: contacts, prices and logos.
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

export const logos = {
  Rodi: "/clients/rodi.svg",
  Bzaar: "/clients/bzaar.svg",
  Taweeth: "/clients/taweeth.svg",
};
