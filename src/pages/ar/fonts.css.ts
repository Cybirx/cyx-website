// The Arabic font, packed into one stylesheet that only the Arabic pages load.
// Its licence allows use on a website but not sharing the font files, so they
// are never published as files and are not in the repository. See README.md.
const files = import.meta.glob<string>("/src/fonts/thmanyahsans-{Light,Regular,Medium}.otf", {
  query: "?inline",
  import: "default",
  eager: true,
});
const weights: Record<string, number> = { Light: 300, Regular: 400, Medium: 500 };

export function GET() {
  const css = Object.entries(files).map(([path, data]) => {
    const weight = weights[path.match(/-(\w+)\.otf$/)![1]];
    return `@font-face{font-family:"Thmanyah Sans";font-weight:${weight};font-display:swap;src:url(${data}) format("opentype")}`;
  });
  return new Response(css.join("\n") || "/* No font files in src/fonts. */", { headers: { "Content-Type": "text/css" } });
}
