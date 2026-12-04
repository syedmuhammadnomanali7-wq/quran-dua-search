
import Link from "next/link";
import { notFound } from "next/navigation";
import AyahJump from "./ayah-jump";

interface Ayah {
  numberInSurah: number;
  text: string;
  juz: number;
  page: number;
}

interface SurahInfo {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
  ayahs: Ayah[];
}

interface EditionResponse {
  code: number;
  data: SurahInfo[];
}

const BISMILLAH = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ";

function normalizeArabic(text: string): string {
  return text
    .replace(/ٱ/g, "ا")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06EDـ]/g, "")
    .replace(/\s+/g, "");
}

function removeBismillahPrefix(text: string): string {
  const normalizedText = normalizeArabic(text);
  const normalizedBismillah = normalizeArabic(BISMILLAH);

  if (!normalizedText.startsWith(normalizedBismillah)) {
    return text;
  }

  let originalIndex = 0;
  let normalizedPart = "";

  for (const character of text) {
    originalIndex += character.length;
    normalizedPart += normalizeArabic(character);

    if (normalizedPart.length >= normalizedBismillah.length) {
      break;
    }
  }

  return text.slice(originalIndex).trim();
}

async function getSurah(number: string) {
  const surahNumber = Number(number);

  if (
    !Number.isInteger(surahNumber) ||
    surahNumber < 1 ||
    surahNumber > 114
  ) {
    notFound();
  }

  const url = `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,en.sahih,ur.jalandhry`;

  try {
    const response = await fetch(url, {
      next: { revalidate: 86400 },
    });

    if (!response.ok) {
      throw new Error("Surah could not be loaded");
    }

    const result = await response.json();

    if (result.code !== 200 || !Array.isArray(result.data)) {
      throw new Error("Invalid Quran API response");
    }

    return result.data as SurahInfo[];
  } catch {
    throw new Error("Unable to load Surah. Please try again later.");
  }
}

export default async function SurahReadingPage({
  params,
}: {
  params: Promise<{ number: string }>;
}) {
  const { number } = await params;
  const editions = await getSurah(number);

  const arabic = editions[0];
  const english = editions[1];
  const urdu = editions[2];

  if (!arabic || !english || !urdu) {
    throw new Error("Surah translations are unavailable.");
  }

  const showSeparateBismillah =
    arabic.number !== 1 && arabic.number !== 9;

  return (
    <main className="min-h-screen bg-[#faf8f1] px-4 py-10 text-[#183c32]">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/surahs"
          className="mb-8 inline-block text-sm font-semibold text-emerald-800 hover:underline"
        >
          ← Back to Surah Explorer
        </Link>

        <header className="mb-6 rounded-3xl border border-[#e7dfc9] bg-white p-8 text-center shadow-sm">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#b18b43]">
            Surah {arabic.number} of 114
          </p>

          <h1 className="mb-3 text-4xl font-bold">
            {arabic.englishName}
          </h1>

          <p className="mb-3 text-5xl leading-relaxed" dir="rtl">
            {arabic.name}
          </p>

          <p className="text-sm text-gray-600">
            {arabic.englishNameTranslation} · {arabic.numberOfAyahs} Ayahs ·{" "}
            {arabic.revelationType}
          </p>
        </header>

        <AyahJump totalAyahs={arabic.numberOfAyahs} />

        {showSeparateBismillah && (
          <div
            className="mb-6 rounded-2xl border border-[#e7dfc9] bg-white px-4 py-8 text-center shadow-sm"
            dir="rtl"
            lang="ar"
          >
            <p className="text-3xl leading-loose text-[#183c32]">
              {BISMILLAH}
            </p>
          </div>
        )}

        <div className="space-y-6">
          {arabic.ayahs.map((ayah, index) => {
            const displayArabicText =
              index === 0 && showSeparateBismillah
                ? removeBismillahPrefix(ayah.text)
                : ayah.text;

            return (
              <article
                id={`ayah-${ayah.numberInSurah}`}
                key={ayah.numberInSurah}
                className="scroll-mt-6 rounded-2xl border border-[#e7dfc9] bg-white p-6 shadow-sm"
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-800 text-sm font-bold text-white">
                    {ayah.numberInSurah}
                  </span>

                  <span className="text-xs text-gray-500">
                    Juz {ayah.juz} · Page {ayah.page}
                  </span>
                </div>

                <p
                  className="mb-7 text-right text-3xl leading-[2.2] text-[#183c32]"
                  dir="rtl"
                  lang="ar"
                >
                  {displayArabicText}
                </p>

                <div className="space-y-4 border-t border-gray-100 pt-5">
                  <div>
                    <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
                      English Translation
                    </h2>

                    <p className="text-base leading-8 text-gray-700">
                      {english.ayahs[index]?.text ?? "Translation unavailable"}
                    </p>
                  </div>

                  <div>
                    <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
                      Urdu Translation
                    </h2>

                    <p
                      className="text-right text-lg leading-10 text-gray-700"
                      dir="rtl"
                      lang="ur"
                    >
                      {urdu.ayahs[index]?.text ?? "ترجمہ دستیاب نہیں"}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-10 flex items-center justify-between gap-4">
          {arabic.number > 1 ? (
            <Link
              href={`/surahs/${arabic.number - 1}`}
              className="rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
            >
              ← Previous Surah
            </Link>
          ) : (
            <span />
          )}

          {arabic.number < 114 ? (
            <Link
              href={`/surahs/${arabic.number + 1}`}
              className="rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
            >
              Next Surah →
            </Link>
          ) : (
            <span />
          )}
        </div>
      </div>
    </main>
  );
}
