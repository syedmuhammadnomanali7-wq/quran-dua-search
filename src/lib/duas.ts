
import type { Dua } from "./types";

export interface DuaSearchOptions {
  category?: string;
  language?: string;
}

export function searchDuas(
  duas: Dua[],
  query: string,
  options: DuaSearchOptions = {}
): Dua[] {
  const normalizedQuery = query.trim().toLowerCase();

  return duas.filter((dua) => {
    const matchesQuery =
      !normalizedQuery ||
      [
        dua.title,
        dua.arabicText,
        dua.transliteration ?? "",
        dua.translation ?? "",
        dua.source,
        dua.reference
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);

    const matchesCategory =
      !options.category ||
      dua.category?.toLowerCase() ===
        options.category.toLowerCase();

    const matchesLanguage =
      !options.language ||
      dua.language?.toLowerCase() ===
        options.language.toLowerCase();

    return (
      matchesQuery &&
      matchesCategory &&
      matchesLanguage
    );
  });
}

export function getDuaBySlug(
  duas: Dua[],
  slug: string
): Dua | undefined {
  return duas.find((dua) => dua.slug === slug);
}
