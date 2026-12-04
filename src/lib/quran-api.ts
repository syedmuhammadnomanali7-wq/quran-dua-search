
import type { QuranAyah, QuranSurah } from "./types";

const QURAN_API_BASE = "https://api.alquran.cloud/v1";

interface ApiResponse<T> {
  code: number;
  status: string;
  data: T;
}

async function fetchQuranData<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${QURAN_API_BASE}${endpoint}`, {
    headers: {
      Accept: "application/json"
    },
    next: {
      revalidate: 86400
    }
  });

  if (!response.ok) {
    throw new Error(
      `Quran API request failed: ${response.status}`
    );
  }

  const result = (await response.json()) as ApiResponse<T>;

  if (result.code !== 200 || !result.data) {
    throw new Error("Unable to retrieve verified Quran data.");
  }

  return result.data;
}

/**
 * Fetch one Quran ayah in Uthmani Arabic script.
 * The original Arabic text is returned without normalization.
 */
export async function getQuranAyah(
  surah: number,
  ayah: number
): Promise<QuranAyah> {
  const data = await fetchQuranData<QuranAyah>(
    `/ayah/${surah}:${ayah}/quran-uthmani`
  );

  return data;
}

/**
 * Fetch a complete surah in Uthmani Arabic script.
 */
export async function getQuranSurah(
  surah: number
): Promise<QuranSurah> {
  const data = await fetchQuranData<QuranSurah>(
    `/surah/${surah}/quran-uthmani`
  );

  return data;
}

/**
 * Fetch a translation separately.
 * The caller must specify the translation edition.
 */
export async function getAyahTranslation(
  surah: number,
  ayah: number,
  edition: string
): Promise<string> {
  if (!edition.trim()) {
    throw new Error("A translation edition is required.");
  }

  const data = await fetchQuranData<{ text: string }>(
    `/ayah/${surah}:${ayah}/${encodeURIComponent(edition)}`
  );

  return data.text;
}
