
import Link from "next/link";
import { notFound } from "next/navigation";
import { DUAS } from "@/lib/duas-data";
import DuaAudioPlayer from "../dua-audio-player";
import DuaDetailsActions from "./dua-details-actions";

interface DuaDetailsPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function DuaDetailsPage({
  params,
}: DuaDetailsPageProps) {
  const { slug } = await params;

  const dua = DUAS.find((item) => item.slug === slug);

  if (!dua) {
    notFound();
  }

  // Quran reference se Surah aur Ayah number hasil karein
  const quranReferenceMatch = dua.reference.match(
    /(?:^|\s)(\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?$/
  );

  const surahNumber = quranReferenceMatch
    ? Number(quranReferenceMatch[1])
    : null;

  const ayahNumber = quranReferenceMatch
    ? Number(quranReferenceMatch[2])
    : null;

  const hasValidQuranReference =
    dua.source.toLowerCase().includes("quran") &&
    surahNumber !== null &&
    ayahNumber !== null &&
    surahNumber >= 1 &&
    surahNumber <= 114 &&
    ayahNumber >= 1;

  return (
    <main className="min-h-screen bg-[#faf8f1] px-4 py-10 text-[#183c32]">
      <div className="mx-auto max-w-4xl">

        <Link
          href="/duas"
          className="mb-8 inline-block font-semibold text-[#145B45] hover:underline"
        >
          ← Back to Daily Duas
        </Link>

        <article className="rounded-2xl border border-[#e7dfce] bg-white p-5 shadow-sm sm:p-8">

          <header className="mb-8 text-center">
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#987331]">
              Quran & Dua
            </p>

            <span className="inline-block rounded-full bg-[#e9f0e9] px-4 py-2 text-sm font-semibold text-[#286044]">
              {dua.category ?? "General"}
            </span>

            <h1 className="mt-5 text-3xl font-bold sm:text-4xl">
              {dua.title}
            </h1>
          </header>

          <section className="mb-8 rounded-2xl bg-[#faf8f1] px-4 py-8 sm:px-7">
            <h2 className="mb-6 text-center text-sm font-bold uppercase tracking-wider text-[#987331]">
              Arabic Text
            </h2>

            <p
              dir="rtl"
              lang="ar"
              className="text-right text-3xl leading-[2.4] text-[#183c32] sm:text-5xl"
            >
              {dua.arabicText}
            </p>
          </section>

          {dua.audioReferences && dua.audioReferences.length > 0 && (
            <section className="mb-8">
              <h2 className="mb-4 text-lg font-bold text-[#183c32]">
                Listen to Quran Recitation
              </h2>

              <DuaAudioPlayer references={dua.audioReferences} />
            </section>
          )}

          {dua.transliteration && (
            <section className="mb-8 rounded-xl bg-[#f7f5ef] p-5">
              <h2 className="mb-3 text-lg font-bold text-[#987331]">
                Roman Pronunciation
              </h2>

              <p className="text-base leading-8 text-gray-700">
                {dua.transliteration}
              </p>
            </section>
          )}

          {dua.translation && (
            <section className="mb-8">
              <h2 className="mb-3 text-lg font-bold text-[#987331]">
                Urdu Translation
              </h2>

              <p
                dir="rtl"
                lang="ur"
                className="text-right text-xl leading-[2.2] text-gray-700"
              >
                {dua.translation}
              </p>
            </section>
          )}

          <section className="rounded-xl border border-[#e7dfce] bg-[#faf8f1] p-5">
            <h2 className="mb-3 text-lg font-bold text-[#183c32]">
              Source & Reference
            </h2>

            <p className="font-semibold text-[#286044]">
              Source: {dua.source}
            </p>

            <p className="mt-2 text-sm text-gray-600">
              Reference: {dua.reference}
            </p>

            {hasValidQuranReference && (
              <Link
                href={`/surahs/${surahNumber}#ayah-${ayahNumber}`}
                className="mt-5 inline-flex rounded-xl bg-[#145B45] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#104634]"
              >
                Read Original Ayah in Quran →
              </Link>
            )}
          </section>

          <DuaDetailsActions dua={dua} />

          <div className="mt-8 text-center">
            <Link
              href="/duas"
              className="inline-block rounded-xl bg-[#145B45] px-6 py-3 font-semibold text-white transition hover:bg-[#104634]"
            >
              Explore More Duas
            </Link>
          </div>

        </article>

        <footer className="mt-8 text-center text-sm text-gray-500">
          Quran & Dua — Read, Learn and Remember Allah.
        </footer>

      </div>
    </main>
  );
}
