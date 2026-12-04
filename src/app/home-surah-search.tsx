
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

// Search ke liye spelling ko aik jaisi banana
function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[^a-z0-9\u0600-\u06FF]/g, "");
}

// Do spellings mein kitna farq hai?
function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);

  for (let i = 1; i <= a.length; i++) {
    let previous = row[0];
    row[0] = i;

    for (let j = 1; j <= b.length; j++) {
      const old = row[j];
      row[j] = Math.min(
        row[j] + 1,
        row[j - 1] + 1,
        previous + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
      previous = old;
    }
  }

  return row[b.length];
}

// Typing mistakes aur common spellings ke liye matching
function spellingMatches(query: string, candidate: string): boolean {
  if (!query || !candidate) return false;

  if (candidate.includes(query) || query.includes(candidate)) {
    return true;
  }

  if (query.length < 4 || candidate.length < 4) {
    return false;
  }

  const distance = editDistance(query, candidate);
  const allowedErrors =
    query.length >= 8 ? 2 : query.length >= 5 ? 1 : 0;

  return distance <= allowedErrors;
}

// Common Roman Urdu / English spellings
const SURAH_ALIASES: Record<number, string[]> = {
  1: ["fatiha", "fateha", "faatihah"],
  2: ["baqarah", "baqara", "bakara", "baqra"],
  3: ["imran", "imraan", "aal imran"],
  4: ["nisa", "nisaa", "nisaah"],
  5: ["maidah", "maida", "maidaah"],
  6: ["anam", "anaam"],
  7: ["araf", "aaraaf"],
  9: ["taubah", "tawbah", "toba"],
  10: ["yunus", "younus"],
  12: ["yusuf", "yousuf", "yoosuf"],
  18: ["kahf", "kaif"],
  19: ["maryam", "mariam", "maryum"],
  20: ["taha", "taaha"],
  21: ["anbiya", "ambiya"],
  24: ["noor", "nur"],
  36: ["yaseen", "yasin", "yaasin", "ya seen", "ya-sin"],
  37: ["saffat", "saffaat"],
  40: ["ghafir", "momin", "mumin"],
  41: ["fussilat", "ha meem sajdah"],
  43: ["zukhruf", "zukhraf"],
  44: ["dukhan", "dukhaan"],
  45: ["jathiya", "jasiyah"],
  48: ["fath", "fatah"],
  49: ["hujurat", "hujraat"],
  50: ["qaf", "qaaf"],
  51: ["dhariyat", "zariyat"],
  53: ["najm", "najam"],
  55: ["rahman", "rehman", "rehmaan", "rahmaan"],
  56: ["waqiah", "waqia", "waqiya"],
  67: ["mulk", "mulak"],
  68: ["qalam", "kalam"],
  69: ["haqqah", "haqqa"],
  70: ["maarij", "maarij"],
  71: ["nuh", "nooh"],
  72: ["jinn", "jin"],
  73: ["muzzammil", "muzammil"],
  74: ["muddaththir", "mudassir"],
  75: ["qiyamah", "qayamat", "qiyamat"],
  78: ["naba", "nabae"],
  79: ["naziat", "naziaat"],
  80: ["abasa", "abasa"],
  81: ["takwir", "takveer"],
  82: ["infitar", "infitaar"],
  83: ["mutaffifin", "mutaffifeen"],
  84: ["inshiqaq", "inshiqaaq"],
  85: ["buruj", "burooj"],
  86: ["tariq", "tareq"],
  87: ["ala", "aala"],
  88: ["ghashiyah", "ghashiya"],
  89: ["fajr", "fajar"],
  90: ["balad", "bald"],
  91: ["shams", "shams"],
  92: ["layl", "lail", "lail"],
  93: ["duha", "zuha"],
  94: ["sharh", "inshirah"],
  95: ["tin", "teen"],
  96: ["alaq", "iqra"],
  97: ["qadr", "qadar"],
  98: ["bayyinah", "bayina"],
  99: ["zilzal", "zalzalah"],
  100: ["adiyat", "adiyaat"],
  101: ["qariah", "qaria"],
  102: ["takathur", "takassur"],
  103: ["asr", "asar"],
  104: ["humazah", "humaza"],
  105: ["fil", "feel"],
  106: ["quraish", "quraish"],
  107: ["maun", "mao'on"],
  108: ["kawthar", "kausar"],
  109: ["kafirun", "kafiroon"],
  110: ["nasr", "nasar"],
  111: ["masad", "lahab"],
  112: ["ikhlas", "ikhlaas"],
  113: ["falaq", "falak"],
  114: ["nas", "naas"],
};

export default function HomeSurahSearch({
  surahs,
}: HomeSurahSearchProps) {
  const [search, setSearch] = useState("");

  const filteredSurahs = useMemo(() => {
    const rawQuery = search.trim();

    if (!rawQuery) return surahs;

    // Number search: 36 ya 036 likhne par Surah 36
    if (/^\d+$/.test(rawQuery)) {
      const number = Number(rawQuery);
      return surahs.filter((surah) => surah.number === number);
    }

    // 36:1 jaisi reference mein Surah number se match
    const referenceMatch = rawQuery.match(/^(\d+)\s*:\s*\d+$/);
    if (referenceMatch) {
      const number = Number(referenceMatch[1]);
      return surahs.filter((surah) => surah.number === number);
    }

    let query = normalize(rawQuery);

    // "Surah Yaseen" mein Surah lafz hata dein
    query = query.replace(/^(surah|soorah)/, "");

    if (!query) return surahs;

    const results = surahs
      .map((surah) => {
        const names = [
          surah.name,
          surah.englishName,
          surah.englishNameTranslation,
          ...(SURAH_ALIASES[surah.number] || []),
        ].map(normalize);

        let score = 0;

        for (const name of names) {
          if (!name) continue;

          if (name === query) {
            score = Math.max(score, 100);
          } else if (name.includes(query)) {
            score = Math.max(score, 90);
          } else if (query.includes(name)) {
            score = Math.max(score, 85);
          } else if (spellingMatches(query, name)) {
            score = Math.max(score, 75);
          }

          // Naam ke alag alfaaz ko bhi check karein
          const words = name.match(/[a-z]+/g) || [];

          for (const word of words) {
            if (word === query) {
              score = Math.max(score, 95);
            } else if (spellingMatches(query, word)) {
              score = Math.max(score, 70);
            }
          }
        }

        return { surah, score };
      })
      .filter((item) => item.score > 0)
      .sort(
        (a, b) =>
          b.score - a.score || a.surah.number - b.surah.number
      );

    return results.map((item) => item.surah);
  }, [search, surahs]);

  return (
    <>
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
            placeholder="Search Surah name, spelling or number..."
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
            You can search with different spellings or Surah number.
          </p>

          <p className="text-xs font-bold text-[#145B45]">
            {filteredSurahs.length} of {surahs.length} Surahs
          </p>
        </div>
      </div>

      {filteredSurahs.length === 0 ? (
        <div className="rounded-2xl border border-[#E8E3D6] bg-white px-5 py-14 text-center">
          <div className="mb-4 text-4xl text-[#B38A3C]">⌕</div>

          <h3 className="text-xl font-bold text-[#173C32]">
            No Surah Found
          </h3>

          <p className="mt-2 text-sm text-[#78877E]">
            Please check the spelling or try the Surah number.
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
