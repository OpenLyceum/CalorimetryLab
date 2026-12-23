/**
 * plainMarkup.ts
 *
 * RichText markup as plain text for screen readers: digits and charges become Unicode subscripts
 * and superscripts (H₂O, Ca²⁺), and a word in a subscript is set off by spaces ("T peak").
 */

const SUBSCRIPTS: Readonly<Record<string, string>> = Object.fromEntries(
  [..."₀₁₂₃₄₅₆₇₈₉"].map((character, digit) => [`${digit}`, character]),
);
const SUPERSCRIPTS: Readonly<Record<string, string>> = {
  ...Object.fromEntries([..."⁰¹²³⁴⁵⁶⁷⁸⁹"].map((character, digit) => [`${digit}`, character])),
  "+": "⁺",
  "−": "⁻",
};

const mapCharacters = (text: string, map: Readonly<Record<string, string>>) =>
  [...text].map((character) => map[character] ?? character).join("");

export function plainMarkup(markup: string): string {
  return markup
    .replace(
      /<sub>(\p{L}{2,})<\/sub>(?=(\p{L})?)/gu,
      (_match, word: string, next?: string) => ` ${word}${next ? " " : ""}`,
    )
    .replace(/<sub>(.*?)<\/sub>/g, (_match, text: string) => mapCharacters(text, SUBSCRIPTS))
    .replace(/<sup>(.*?)<\/sup>/g, (_match, text: string) => mapCharacters(text, SUPERSCRIPTS))
    .replace(/<[^>]+>/g, "");
}
