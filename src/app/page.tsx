
import Link from "next/link";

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

async function getSurahs(): Promise<Surah[] | null> {
  try {
    const response = await fetch("https://api.alquran.cloud/v1/surah", {
      next: { revalidate: 86400 },
    });

    if (!response.ok) {
      return null;
    }

    const result: SurahApiResponse = await response.json();

    if (result.code !== 200 || !Array.isArray(result.data)) {
      return null;
    }

    return result.data;
  } catch (error) {
    console.error("Surah list error:", error);
    return null;
  }
}

export default async function SurahsPage() {
  const surahs = await getSurahs();

  return (
    <main className="min-h-screen bg-[#FAF9F4] text-[#173C32]">
      {/* HEADER */}
      <header className="border-b border-[#E9E5D8] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#145B45] text-2xl text-[#E9C878]">
              ۞
            </div>

            <div>
              <h1 className="text-xl font-bold">
                Quran <span className="text-[#B38A3C]">&</span> Dua
              </h1>
              <p className="text-[10px] tracking-[2px] text-[#78877E]">
                YOUR ISLAMIC COMPANION
              </p>
            </div>
          </Link>

          <nav className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className="rounded-full bg-[#145B45] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#104634]"
            >
              Home
            </Link>

            <Link
              href="/duas"
              className="rounded-full border border-[#B38A3C] bg-[#FAF5E9] px-5 py-2.5 text-sm font-semibold text-[#8A682B] transition hover:bg-[#F1E6CE]"
            >
              Daily Duas
            </Link>
          </nav>
        </div>
      </header>

      {/* PAGE INTRODUCTION */}
      <section className="bg-[#123F32] px-5 py-16 text-center text-white">
        <p className="mb-4 text-xs font-bold tracking-[3px] text-[#E8CC8C]">
          THE HOLY QURAN
        </p>

        <h2 className="mb-4 text-4xl font-bold sm:text-5xl">
          Surah Explorer
        </h2>

        <p className="mx-auto max-w-2xl text-sm leading-7 text-white/75 sm:text-base">
          Explore all 114 chapters of the Holy Quran. Select any Surah to read
          its original Arabic text with English and Urdu translations.
        </p>

        <div className="mt-8 inline-flex rounded-full border border-[#E8CC8C]/30 bg-white/5 px-6 py-3 text-sm font-semibold text-[#E8CC8C]">
          114 Surahs · 30 Juz · Complete Quran
        </div>

        <div className="mt-8">
          <Link
            href="/duas"
            className="inline-flex items-center gap-2 rounded-xl bg-[#E8CC8C] px-7 py-3.5 font-bold text-[#123F32] shadow-lg transition hover:-translate-y-1 hover:bg-[#F2DCA8]"
          >
            <span>۞</span>
            Explore Daily Duas
            <span>→</span>
          </Link>
        </div>
      </section>

      {/* SURAH LIST */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        {surahs === null ? (
          <div className="rounded-2xl border border-red-200 bg-white p-10 text-center">
            <h3 className="text-xl font-bold text-red-700">
              Surahs Could Not Be Loaded
            </h3>

            <p className="mt-3 text-sm leading-7 text-[#78877E]">
              The Quran service is temporarily unavailable. Please check your
              internet connection and try again.
            </p>

            <Link
              href="/surahs"
              className="mt-6 inline-flex rounded-xl bg-[#145B45] px-6 py-3 font-semibold text-white hover:bg-[#104634]"
            >
              Try Again
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-9 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-2xl font-bold">
                  All Surahs
                </h3>
                <p className="mt-2 text-sm text-[#78877E]">
                  Browse the complete collection of Quranic chapters.
                </p>
              </div>

              <span className="rounded-full bg-[#EAF2EC] px-5 py-2.5 text-sm font-bold text-[#145B45]">
                {surahs.length} Surahs
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {surahs.map((surah) => (
                <Link
                  key={surah.number}
                  href={`/surahs/${surah.number}`}
                  className="group flex items-center gap-4 rounded-2xl border border-[#E8E3D6] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-[#145B45] hover:shadow-lg"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EAF2EC] font-bold text-[#145B45] transition group-hover:bg-[#145B45] group-hover:text-white">
                    {surah.number}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 className="truncate font-bold text-[#173C32]">
                      {surah.englishName}
                    </h4>

                    <p className="mt-1 text-xs text-[#78877E]">
                      {surah.englishNameTranslation}
                    </p>

                    <p className="mt-2 text-xs text-[#9A9F96]">
                      {surah.numberOfAyahs} Ayahs · {surah.revelationType}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p
                      dir="rtl"
                      lang="ar"
                      className="text-2xl text-[#B38A3C]"
                    >
                      {surah.name}
                    </p>

                    <span className="mt-1 block text-xs text-[#145B45]">
                      Read →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </section>

      {/* FOOTER */}
      <footer className="bg-[#123F32] px-5 py-10 text-center text-white">
        <div className="mb-3 text-3xl text-[#E8CC8C]">۞</div>
        <h2 className="text-xl font-bold">Quran & Dua</h2>
        <p className="mt-3 text-sm text-white/60">
          Explore the words. Discover the wisdom. Strengthen your faith.
        </p>
        <p className="mt-6 text-xs text-white/40">
          © {new Date().getFullYear()} Quran & Dua. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
