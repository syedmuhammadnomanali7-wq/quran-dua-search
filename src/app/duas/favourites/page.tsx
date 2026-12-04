
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DUAS } from "@/lib/duas-data";
import type { Dua } from "@/lib/types";
import DuaAudioPlayer from "../dua-audio-player";

export default function FavouriteDuasPage() {
  const [favourites, setFavourites] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("quran-dua-favourites");

      if (saved) {
        const parsed: unknown = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setFavourites(
            parsed.filter(
              (item): item is string => typeof item === "string"
            )
          );
        }
      }
    } catch (error) {
      console.error("Could not load favourite Duas:", error);
    }

    setLoaded(true);
  }, []);

  function removeFavourite(slug: string) {
    const updated = favourites.filter((item) => item !== slug);

    setFavourites(updated);
    localStorage.setItem(
      "quran-dua-favourites",
      JSON.stringify(updated)
    );
  }

  const favouriteDuas: Dua[] = DUAS.filter((dua) =>
    favourites.includes(dua.slug)
  );

  if (!loaded) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-12">
        <p className="text-center text-[#183c32]">
          Loading your Favourite Duas...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf8f1] px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/duas"
          className="mb-6 inline-block font-semibold text-[#145B45] hover:underline"
        >
          ← Back to Daily Duas
        </Link>

        <header className="mb-10 text-center">
          <p className="mb-2 text-sm font-bold uppercase tracking-widest text-[#987331]">
            Your Personal Collection
          </p>

          <h1 className="text-3xl font-bold text-[#183c32] sm:text-4xl">
            My Favourite Duas
          </h1>

          <p className="mt-3 text-gray-600">
            All your saved Duas in one place.
          </p>

          <p className="mt-4 inline-block rounded-full bg-[#e9f0e9] px-5 py-2 text-sm font-bold text-[#286044]">
            {favouriteDuas.length} Favourite Duas
          </p>
        </header>

        {favouriteDuas.length === 0 ? (
          <section className="rounded-2xl border border-[#e7dfce] bg-white px-5 py-14 text-center shadow-sm">
            <p className="text-5xl">♡</p>

            <h2 className="mt-5 text-2xl font-bold text-[#183c32]">
              No Favourite Duas Yet
            </h2>

            <p className="mt-3 text-gray-600">
              Visit Daily Duas and press the Favourite button
              to save your favourite Duas here.
            </p>

            <Link
              href="/duas"
              className="mt-6 inline-block rounded-xl bg-[#145B45] px-6 py-3 font-semibold text-white transition hover:bg-[#104634]"
            >
              Explore Daily Duas
            </Link>
          </section>
        ) : (
          <section className="space-y-6">
            {favouriteDuas.map((dua) => (
              <article
                key={dua.slug}
                className="rounded-2xl border border-[#e7dfce] bg-white p-5 shadow-sm sm:p-7"
              >
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <span className="rounded-full bg-[#e9f0e9] px-3 py-1 text-sm font-semibold text-[#286044]">
                    {dua.category ?? "General"}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeFavourite(dua.slug)}
                    className="rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700 hover:bg-amber-100"
                  >
                    ★ Remove Favourite
                  </button>
                </div>

                <h2 className="mb-5 text-xl font-bold text-[#183c32]">
                  {dua.title}
                </h2>

                <p
                  dir="rtl"
                  lang="ar"
                  className="mb-6 text-right text-3xl leading-[2.2] text-[#183c32] sm:text-4xl"
                >
                  {dua.arabicText}
                </p>

                <DuaAudioPlayer references={dua.audioReferences} />

                {dua.transliteration && (
                  <div className="mb-5 rounded-xl bg-[#f7f5ef] p-4">
                    <h3 className="mb-2 text-sm font-bold text-[#987331]">
                      Roman Pronunciation
                    </h3>

                    <p className="text-base leading-8 text-gray-700">
                      {dua.transliteration}
                    </p>
                  </div>
                )}

                {dua.translation && (
                  <div className="mb-5">
                    <h3 className="mb-2 text-sm font-bold text-[#987331]">
                      Urdu Translation
                    </h3>

                    <p
                      dir="rtl"
                      lang="ur"
                      className="text-right text-lg leading-9 text-gray-700"
                    >
                      {dua.translation}
                    </p>
                  </div>
                )}

                <div className="border-t border-[#eee8dc] pt-4">
                  <p className="text-sm font-semibold text-[#286044]">
                    Source: {dua.source}
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    Reference: {dua.reference}
                  </p>
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
