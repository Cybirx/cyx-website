// A service request, as the order form sends it. Used by the form, for WhatsApp, and by the Worker, for the email.

import { formatPrice, languageIds, needIds, packageIds, prices, tierIds, type PackageId, type Tier } from "./data/site";
import type en from "./i18n/en";

export type RequestWords = {
  order: typeof en.order;
  packages: Record<PackageId, { name: string }>;
  tiers: Record<Tier, { name: string }>;
};

/** The longest answer each text field takes. */
export const maxLength = { first: 80, last: 80, email: 200, phone: 40, company: 120, existing: 300, message: 5000 };
export type TextField = keyof typeof maxLength;

export const answer = (data: FormData, field: TextField) =>
  String(data.get(field) ?? "")
    .replaceAll("\r\n", "\n")
    .trim();

export const clientName = (data: FormData) => `${answer(data, "first")} ${answer(data, "last")}`;

/** The chosen package with its size and price. The price is always ours, never the browser's. */
function packageLine(data: FormData, { order, packages, tiers }: RequestWords) {
  const id = packageIds.find((id) => id === data.get("package"));
  const size = tierIds.find((id) => id === data.get("size"));
  if (!id) return order.unsure;
  if (!size) return packages[id].name;
  // The invisible left-to-right mark keeps "$" before the number in Arabic text.
  return `${packages[id].name}${order.comma}${tiers[size].name} (\u200e${formatPrice(prices[id][size])})`;
}

/** Every answer the client gave, with its label. Empty answers are left out. */
export function describeRequest(data: FormData, words: RequestWords): Record<string, string> {
  const { order } = words;
  const chosen = <Id extends string>(field: string, ids: readonly Id[], names: Record<Id, string>) =>
    ids
      .filter((id) => data.getAll(field).includes(id))
      .map((id) => names[id])
      .join(order.comma);

  const rows = [
    [order.package, packageLine(data, words)],
    [order.message, answer(data, "message")],
    [order.needs, chosen("needs", needIds, order.needNames)],
    [order.languages, chosen("languages", languageIds, order.languageNames)],
    [order.when, order.whenOptions[Number(data.get("when"))]],
    [order.existing, answer(data, "existing")],
    [order.name, clientName(data)],
    [order.company, answer(data, "company")],
    [order.email, answer(data, "email")],
    [order.phone, answer(data, "phone")],
  ];
  return Object.fromEntries(rows.filter(([, value]) => value).map(([label, value]) => [label.replace(/[?؟]$/, ""), value]));
}

export const asText = (details: Record<string, string>) =>
  Object.entries(details)
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");
