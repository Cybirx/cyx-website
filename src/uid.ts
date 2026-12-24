/** Ids for SVG parts that are referenced by url(#…), unique across the build. */
let count = 0;
export const uid = (prefix: string) => `${prefix}${++count}`;
