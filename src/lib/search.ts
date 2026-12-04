
import { normalizeSearchText } from "./arabic-normalize";
import type { QuranSearchResult } from "./types";

export interface SearchableAyah {
  surah: number;
  ayah: number;
  arabicText: string;
  translation?: string;
  translator?: string;
  source?: string;
}

export function searchQuranText(
  query: string,
  ayahs: SearchableAyah[]
): QuranSearchResult[] {
  const normalizedQuery = normalizeSearchText(query);

  if (!normalizedQuery) {
    return [];
  }

  const queryWords = normalizedQuery.split(" ");

  return ayahs
    .filter((ayah) => {
      const searchableText = normalizeSearchText(
        `${ayah.arabicText} ${ayah.translation ?? ""}`
      );

      return queryWords.every((word) =>
        searchableText.includes(word)
      );
    })
    .map((ayah) => ({
      reference: {
        surah: ayah.surah,
        ayah: ayah.ayah
      },
      arabicText: ayah.arabicText,
      translation: ayah.translation,
      translator: ayah.translator,
      source: ayah.source
    }));
}
