/** Takes the visible text apart so that its letters can move one by one, then puts it back. */

export interface Letter {
  el: HTMLElement;
  /** Its place in its own text: 0 for the first letter, close to 1 for the last. */
  turn: number;
}

const SKIP = "script, style, svg, select, textarea, .num, .sr-only, .floor, [aria-hidden='true']";
const LETTERS_UP_TO = 44; // longer texts move word by word

const ARABIC = /^[\u0600-\u06ff.,!?:;()]+$/;
const LATIN = /^[A-Za-z.,!?:;()'’&-]+$/;
// A letter with its marks. Two Arabic letters stay together where the font draws them as one shape:
// lam with alef, and any joining letter before reh, zain or a final yeh or noon.
const GLYPHS =
  /ل\p{M}*[اأإآ]\p{M}*|[\u0626\u0628\u062a-\u062e\u0633-\u0647\u064a]\p{M}*(?:[رز]|[ىين](?!\p{M}*[\u0621-\u064a]))\p{M}*|.\p{M}*/gsu;
// Arabic letters change shape where they join. On its own a letter keeps that shape beside a joiner.
const JOINS_NEXT = /[\u0626\u0628\u062a-\u062e\u0633-\u063a\u0640-\u0647\u064a]\p{M}*$/u;
const JOINS_LAST = /^[\u0622-\u064a]/;
const JOINER = "\u200d";
const ARABIC_MARK = "\u061c";

function textNodes() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, (node) => {
    if (node instanceof Element) return node.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP;
    return node.nodeValue!.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
  });
  const range = document.createRange();
  const found: Text[] = [];
  while (walker.nextNode()) {
    range.selectNodeContents(walker.currentNode);
    const box = range.getBoundingClientRect();
    if (box.width && box.bottom > 0 && box.top < innerHeight) found.push(walker.currentNode as Text);
  }
  return found;
}

/** The pieces of a text: spaces, whole words, and words with the width of each letter. */
function read(node: Text, rtl: boolean) {
  const text = node.nodeValue!;
  const range = document.createRange();
  const spell = text.trim().length <= LETTERS_UP_TO;
  // On an Arabic page a run of Latin words keeps its own order, so it moves as one piece.
  const words = rtl ? /[A-Za-z][!-~]*(?:\s+[A-Za-z][!-~]*)*|[^\sA-Za-z]+[!-~]*|\s+/g : /\S+|\s+/g;

  return [...text.matchAll(words)].map(({ 0: word, index }) => {
    const arabic = ARABIC.test(word) && /[\u0600-\u06ff]/.test(word);
    if (!word.trim() || !spell || !(arabic || (!rtl && LATIN.test(word)))) {
      // After Arabic letters a figure like 100% is written the other way round. Alone it needs a reminder.
      const afterArabic = /[\u0621-\u064a][^A-Za-z\u0621-\u064a]*$/.test(text.slice(0, index));
      return { word: afterArabic && /^\d/.test(word) ? ARABIC_MARK + word : word, arabic, glyphs: [] };
    }
    const glyphs = [...word.matchAll(GLYPHS)].map((g) => {
      range.setStart(node, index + g.index);
      range.setEnd(node, index + g.index + g[0].length);
      return { text: g[0], width: range.getBoundingClientRect().width };
    });
    return { word, arabic, glyphs };
  });
}

export function takeApart() {
  const rtl = document.documentElement.dir === "rtl";
  // Measure everything first, then change the page once.
  const texts = textNodes().map((node) => ({ node, pieces: read(node, rtl) }));
  const letters: Letter[] = [];
  const swapped: { node: Text; whole: HTMLElement }[] = [];

  for (const { node, pieces } of texts) {
    const whole = document.createElement("span");
    // The header runs left to right on Arabic pages too, but Arabic words still read right to left.
    if (/[\u0600-\u06ff]/.test(node.nodeValue!)) whole.dir = "rtl";
    const own: HTMLElement[] = [];
    const box = (text: string) => {
      const el = document.createElement("span");
      el.style.display = "inline-block";
      el.style.whiteSpace = "nowrap";
      el.textContent = text;
      return el;
    };
    for (const { word, arabic, glyphs } of pieces) {
      if (!word.trim()) {
        whole.append(word);
        continue;
      }
      if (!glyphs.length) {
        const el = box(word);
        own.push(el);
        whole.append(el);
        continue;
      }
      const el = box("");
      el.dir = arabic ? "rtl" : "ltr";
      glyphs.forEach(({ text, width }, i) => {
        const before = i > 0 && JOINS_NEXT.test(glyphs[i - 1].text) && JOINS_LAST.test(text);
        const after = i < glyphs.length - 1 && JOINS_NEXT.test(text) && JOINS_LAST.test(glyphs[i + 1].text);
        const letter = box((before ? JOINER : "") + text + (after ? JOINER : ""));
        letter.style.width = `${width - 0.016}px`; // browsers round up, and a long text would wrap
        own.push(letter);
        el.append(letter);
      });
      whole.append(el);
    }
    own.forEach((el, i) => letters.push({ el, turn: i / own.length }));
    node.replaceWith(whole);
    swapped.push({ node, whole });
  }

  return {
    letters,
    putBack() {
      for (const { node, whole } of swapped) whole.replaceWith(node);
    },
  };
}
