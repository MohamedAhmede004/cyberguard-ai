/**
 * Text normalization shared by the detectors.
 *
 * Speech recognition returns Arabic without the spelling the dictionaries use:
 * hamza is dropped, diacritics appear or vanish between runs, and a final
 * ta-marbuta is written either way. Normalizing both the transcript and the
 * pattern terms to one form means a term like "إيقاف" still matches "ايقاف".
 */
export function normalizeText(input: string) {
  return input
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/[ىي]/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[\u200c-\u200f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
