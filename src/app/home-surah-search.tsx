
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

interface HomeSurahSearchProps {
  surahs: Surah[];
}

export default function HomeSurahSearch({
  surahs,
}: HomeSurahSearchProps) {
  const [search, setSearch] = useState("");

  const filteredSurahs = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return surahs;

    return surahs.filter((surah) => {
      return (
        surah.number.toString().includes(query) ||
        surah.name.includes(query) ||
        surah.englishName.toLowerCase().includes(query) ||
        surah.englishNameTranslation.toLowerCase().includes(query)
      );
    });
  }, [search, surahs]);

  return (
    <>
      {/* SEARCH BAR */}
      <div className="mb-9">
        <label
          htmlFor="home-surah-search"
          className="mb-3 block text-sm font-bold text-[#173C32]"
        >
          Find Your Surah
        </label>

        <div className="relative">
          <span className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-xl text-[#B38A3C]">
            ⌕
          </span>

          <input
            id="home-surah-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search Surah by name, Arabic or number..."
            autoComplete="off"
            className="w-full rounded-2xl border border-[#DCD7C9] bg-white py-5 pl-14 pr-14 text-sm text-[#173C32] shadow-sm outline-none transition placeholder:text-[#9A9F96] focus:border-[#145B45] focus:ring-4 focus:ring-[#145B45]/10"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-5 top-1/2 -translate-y-1/2 rounded-full px-3 py-1 text-sm font-bold text-[#145B45] hover:bg-[#EAF2EC]"
            >
              Clear ✕
            </button>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-[#78877E]">
            Search in Arabic, English, translation or Surah number.
          </p>

          <p className="text-xs font-bold text-[#145B45]">
            {filteredSurahs.length} of {surahs.length} Surahs
          </p>
        </div>
      </div>

      {/* SEARCH RESULTS */}
      {filteredSurahs.length === 0 ? (
        <div className="rounded-2xl border border-[#E8E3D6] bg-white px-5 py-14 text-center">
          <div className="mb-4 text-4xl text-[#B38A3C]">⌕</div>

          <h3 className="text-xl font-bold text-[#173C32]">
            No Surah Found
          </h3>

          <p className="mt-2 text-sm text-[#78877E]">
            Please try another Surah name or number.
          </p>

          <button
            type="button"
            onClick={() => setSearch("")}
            className="mt-5 rounded-xl bg-[#145B45] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#104634]"
          >
            Show All Surahs
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSurahs.map((surah) => (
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
      )}
    </>
  );
}
