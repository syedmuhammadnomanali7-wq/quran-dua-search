
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Dua } from "@/lib/types";
import DuaAudioPlayer from "./dua-audio-player";

interface DuasListProps {
  duas: Dua[];
}

const MAIN_CATEGORIES = [
  "All",
  "Forgiveness",
  "Protection",
  "Prayer",
  "Guidance",
  "Knowledge",
  "Gratitude",
];

export default function DuasList({ duas }: DuasListProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [favourites, setFavourites] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState("");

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

  useEffect(() => {
    if (!loaded) return;

    try {
      localStorage.setItem(
        "quran-dua-favourites",
        JSON.stringify(favourites)
      );
    } catch (error) {
      console.error("Could not save favourite Duas:", error);
    }
  }, [favourites, loaded]);

  const categories = useMemo(() => {
    const existingCategories = Array.from(
      new Set(duas.map((dua) => dua.category ?? "General"))
    );

    const additionalCategories = existingCategories.filter(
      (item) =>
        !MAIN_CATEGORIES.some(
          (main) => main.toLowerCase() === item.toLowerCase()
        )
    );

    return [...MAIN_CATEGORIES, ...additionalCategories];
  }, [duas]);

  const filteredDuas = useMemo(() => {
    const query = search.trim().toLowerCase();

    return duas.filter((dua) => {
      const searchableText = [
        dua.title,
        dua.arabicText,
        dua.transliteration ?? "",
        dua.translation ?? "",
        dua.reference,
        dua.source,
        dua.category ?? "",
        dua.sourceType ?? "",
        dua.narrator ?? "",
        dua.attribution ?? "",
        dua.authenticityNote ?? "",
        dua.translationSource ?? "",
        dua.scholarlyNote ?? "",
        ...(dua.tags ?? []),
        ...(dua.occasions ?? []),
        ...(dua.quranReferences ?? []).flatMap((ref) => [
          ref.surahName ?? "",
          String(ref.surahNumber),
          String(ref.ayahStart),
          String(ref.ayahEnd ?? ""),
        ]),
        ...(dua.hadithReferences ?? []).flatMap((ref) => [
          ref.collection,
          ref.book ?? "",
          ref.chapter ?? "",
          ref.hadithNumber ?? "",
          ref.grading,
          ref.gradedBy ?? "",
          ref.referenceNote ?? "",
        ]),
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !query || searchableText.includes(query);

      const matchesCategory =
        category === "All" ||
        (dua.category ?? "General").toLowerCase() ===
          category.toLowerCase();

      return matchesSearch && matchesCategory;
    });
  }, [duas, search, category]);

  function toggleFavourite(slug: string) {
    setFavourites((current) =>
      current.includes(slug)
        ? current.filter((item) => item !== slug)
        : [...current, slug]
    );
  }

  async function copyDua(dua: Dua) {
    const text = [
      dua.title,
      dua.arabicText,
      dua.transliteration ?? "",
      dua.translation ?? "",
      `${dua.source}: ${dua.reference}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopiedSlug(dua.slug);

      window.setTimeout(() => {
        setCopiedSlug((current) =>
          current === dua.slug ? "" : current
        );
      }, 2000);
    } catch (error) {
      console.error("Could not copy Dua:", error);
      window.alert(
        "Copy nahi ho saka. Browser ki clipboard permission check karein."
      );
    }
  }

  function shareDua(dua: Dua) {
    const text = [
      dua.title,
      dua.arabicText,
      dua.transliteration ?? "",
      dua.translation ?? "",
      `${dua.source}: ${dua.reference}`,
      "Shared from Quran & Dua",
    ]
      .filter(Boolean)
      .join("\n\n");

    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div>
      <section className="mb-8 rounded-2xl border border-[#e7dfce] bg-white p-5 shadow-sm">
        <label
          htmlFor="dua-search"
          className="mb-3 block font-bold text-[#183c32]"
        >
          Search Duas
        </label>

        <input
          id="dua-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by Dua name, Arabic, occasion, topic or reference..."
          className="w-full rounded-xl border border-[#d8c9a8] bg-[#faf8f1] px-4 py-3 text-sm text-[#183c32] outline-none transition placeholder:text-gray-400 focus:border-[#145B45] focus:ring-2 focus:ring-[#145B45]/15"
        />

        <div className="mt-5">
          <p className="mb-3 text-sm font-bold text-[#183c32]">
            Filter by Category
          </p>

          <div className="flex flex-wrap gap-2">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                aria-pressed={category === item}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  category === item
                    ? "border-[#145B45] bg-[#145B45] text-white"
                    : "border-[#d8c9a8] bg-white text-[#183c32] hover:border-[#145B45]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-gray-500" aria-live="polite">
            Showing {filteredDuas.length} of {duas.length} Duas
          </p>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategory("All");
            }}
            className="text-sm font-semibold text-[#145B45] hover:underline"
          >
            Show All
          </button>
        </div>

        <div className="mt-4 rounded-xl bg-[#faf8f1] px-4 py-3 text-sm text-[#6b6252]">
          <span className="font-bold text-[#145B45]">
            {favourites.length}
          </span>{" "}
          Favourite Duas saved on this device
        </div>
      </section>

      {filteredDuas.length === 0 ? (
        <div className="rounded-2xl border border-[#e7dfce] bg-white px-5 py-12 text-center">
          <p className="text-2xl">🔎</p>

          <h2 className="mt-3 text-xl font-bold text-[#183c32]">
            No Duas Found
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Try another search word or select a different category.
          </p>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategory("All");
            }}
            className="mt-5 rounded-xl bg-[#145B45] px-5 py-3 text-sm font-semibold text-white hover:bg-[#104634]"
          >
            Clear Search
          </button>
        </div>
      ) : (
        <section className="space-y-6">
          {filteredDuas.map((dua) => {
            const isFavourite = favourites.includes(dua.slug);
            const isCopied = copiedSlug === dua.slug;

            return (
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
                    onClick={() => toggleFavourite(dua.slug)}
                    aria-pressed={isFavourite}
                    aria-label={
                      isFavourite
                        ? "Remove from favourites"
                        : "Add to favourites"
                    }
                    className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                      isFavourite
                        ? "border-amber-300 bg-amber-50 text-amber-700"
                        : "border-[#e7dfce] bg-white text-gray-600 hover:border-amber-300 hover:text-amber-700"
                    }`}
                  >
                    {isFavourite ? "★ Favourite" : "☆ Add Favourite"}
                  </button>
                </div>

                <h2 className="mb-5 text-xl font-bold text-[#183c32]">
                  {dua.title}
                </h2>

                <div className="mb-5">
                  <Link
                    href={`/duas/${dua.slug}`}
                    className="inline-block rounded-xl border border-[#145B45] px-5 py-2.5 text-sm font-semibold text-[#145B45] transition hover:bg-[#145B45] hover:text-white"
                  >
                    View Full Dua →
                  </Link>
                </div>

                <p
                  dir="rtl"
                  lang="ar"
                  className="mb-6 text-right text-3xl leading-[2.2] text-[#183c32] sm:text-4xl"
                >
                  {dua.arabicText}
                </p>

                <DuaAudioPlayer references={dua.audioReferences} />

                {dua.transliteration && (
                  <div className="mb-5 mt-5 rounded-xl bg-[#f7f5ef] p-4">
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

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => copyDua(dua)}
                    className="rounded-xl bg-[#145B45] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#104634]"
                  >
                    {isCopied ? "✓ Copied" : "▣ Copy Dua"}
                  </button>

                  <button
                    type="button"
                    onClick={() => shareDua(dua)}
                    className="rounded-xl border border-[#d8c9a8] bg-[#faf8f1] px-5 py-3 text-sm font-semibold text-[#183c32] transition hover:border-[#145B45] hover:bg-[#e9f0e9]"
                  >
                    ↗ Share on WhatsApp
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
