import en from "./en";
import ar from "./ar";

export type Lang = "en" | "ar";

/** The words and link prefix for a page, from Astro.currentLocale. */
export function useLang(locale: string | undefined) {
  const lang: Lang = locale === "ar" ? "ar" : "en";
  return {
    lang,
    rtl: lang === "ar",
    t: lang === "ar" ? ar : en,
    link: (path: string) => (lang === "ar" ? `/ar${path}` : path),
  };
}
