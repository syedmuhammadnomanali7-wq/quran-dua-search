
import SurahSearch from "./surahsearch";

interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

interface SurahApiResponse {
  code: number;
  data: Surah[];
}

async function getSurahs(): Promise<Surah[]> {
  const response = await fetch("https://api.alquran.cloud/v1/surah", {
    next: { revalidate: 86400 },
  });

  if (!response.ok) {
    throw new Error("Surah list could not be loaded.");
  }

  const result: SurahApiResponse = await response.json();

  if (result.code !== 200 || !Array.isArray(result.data)) {
    throw new Error("Invalid Surah API response.");
  }

  return result.data;
}

export default async function SurahsPage() {
  const surahs = await getSurahs();

  return (
    <main className="min-h-screen bg-[#faf8f1] px-4 py-10 text-[#183c32]">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#b18b43]">
            The Holy Quran
          </p>

          <h1 className="mb-3 text-4xl font-bold">
            Quran Surahs
          </h1>

          <p className="text-gray-600">
            Explore, search and read all 114 Surahs of the Holy Quran.
          </p>
        </div>

        <SurahSearch surahs={surahs} />
      </div>
    </main>
  );
}
