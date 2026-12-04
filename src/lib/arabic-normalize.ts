
/**
 * Arabic text normalization for search only.
 * Original Quran display text must never be modified.
 */

export function normalizeArabicText(text: string): string {
  return text
    .normalize("NFKC")
    // Remove Arabic diacritics (harakat)
    .replace(/[\u064B-\u065F\u0670]/g, "")
    // Remove Quranic annotation marks
    .replace(/[\u06D6-\u06ED]/g, "")
    // Remove tatweel (kashida)
    .replace(/\u0640/g, "")
    // Normalize common Alef variations
    .replace(/[أإآٱ]/g, "ا")
    // Normalize Alef Maksura
    .replace(/ى/g, "ي")
    // Normalize Persian Yeh and Kaf
    .replace(/ی/g, "ي")
    .replace(/ک/g, "ك")
    // Normalize whitespace
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeSearchText(text: string): string {
  return normalizeArabicText(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}
