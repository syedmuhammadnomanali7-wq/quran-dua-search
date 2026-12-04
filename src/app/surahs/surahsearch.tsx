
"use client";

import { useState } from "react";
import Link from "next/link";

interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

interface Props {
  surahs: Surah[];
}

const aliases: Record<number, string[]> = {
  1: ["fatiha", "fateha", "fatehah", "fatihah"],
  2: ["baqara", "baqarah", "bakara", "bakarah", "baqar", "cow"],
  3: ["imran", "imraan", "aal imran", "ali imran"],
  4: ["nisa", "nisaa", "nisae"],
  5: ["maidah", "maida", "maedah"],
  6: ["anam", "anaam"],
  7: ["araf", "araaf"],
  8: ["anfal"],
  9: ["taubah", "tawbah", "tauba", "toba"],
  10: ["yunus", "younus"],
  11: ["hud"],
  12: ["yusuf", "yousuf"],
  13: ["rad", "raad"],
  14: ["ibrahim", "ibraheem"],
  15: ["hijr"],
  16: ["nahl", "nahal"],
  17: ["isra", "asra"],
  18: ["kahf", "kahaf"],
  19: ["maryam", "mariam", "mary"],
  20: ["taha", "ta ha"],
  21: ["anbiya", "ambiya"],
  22: ["hajj", "haj"],
  23: ["muminun", "mominoon", "momineen"],
  24: ["nur", "noor"],
  25: ["furqan"],
  26: ["shuara", "shoara"],
  27: ["naml"],
  28: ["qasas", "kasas"],
  29: ["ankabut", "ankaboot"],
  30: ["rum", "room"],
  31: ["luqman", "lokman", "lukman"],
  32: ["sajda", "sajdah"],
  33: ["ahzab"],
  34: ["saba"],
  35: ["fatir", "faatir"],
  36: ["yasin", "yaseen", "ya seen"],
  37: ["saffat"],
  38: ["sad"],
  39: ["zumar"],
  40: ["ghafir", "gafir"],
  41: ["fussilat"],
  42: ["shura", "shoora"],
  43: ["zukhruf"],
  44: ["dukhan"],
  45: ["jathiyah", "jasiyah"],
  46: ["ahqaf"],
  47: ["muhammad", "mohammad", "mohammed"],
  48: ["fath"],
  49: ["hujurat"],
  50: ["qaf", "kaaf"],
  51: ["dhariyat", "zariyat"],
  52: ["tur", "toor"],
  53: ["najm"],
  54: ["qamar", "kamar"],
  55: ["rahman", "rehman", "rehmaan", "rahmaan"],
  56: ["waqiah", "waqia", "waqiya"],
  57: ["hadid"],
  58: ["mujadila"],
  59: ["hashr"],
  60: ["mumtahanah"],
  61: ["saff"],
  62: ["jumuah", "jumma", "juma", "jumah"],
  63: ["munafiqun"],
  64: ["taghabun"],
  65: ["talaq"],
  66: ["tahrim"],
  67: ["mulk"],
  68: ["qalam"],
  69: ["haqqah"],
  70: ["maarij"],
  71: ["nuh", "nooh"],
  72: ["jinn", "jin"],
  73: ["muzzammil", "muzammil"],
  74: ["muddaththir", "muddathir", "mudassir"],
  75: ["qiyamah", "qiyama", "qayamat"],
  76: ["insan"],
  77: ["mursalat"],
  78: ["naba"],
  79: ["naziat"],
  80: ["abasa"],
  81: ["takwir"],
  82: ["infitar"],
  83: ["mutaffifin"],
  84: ["inshiqaq"],
  85: ["buruj"],
  86: ["tariq", "tareq"],
  87: ["ala"],
  88: ["ghashiyah"],
  89: ["fajr"],
  90: ["balad"],
  91: ["shams"],
  92: ["lail", "layl", "leil"],
  93: ["duha", "zuha"],
  94: ["sharh", "inshirah"],
  95: ["tin", "teen"],
  96: ["alaq"],
  97: ["qadr"],
  98: ["bayyinah", "baiyina"],
  99: ["zalzalah", "zalzala"],
  100: ["adiyat"],
  101: ["qariah", "qariyah"],
  102: ["takathur", "takasur"],
  103: ["asr"],
  104: ["humazah", "humaza"],
  105: ["fil", "feel"],
  106: ["quraysh", "quresh", "quraish"],
  107: ["maun"],
  108: ["kawthar", "kausar"],
  109: ["kafirun", "kafiroon"],
  110: ["nasr"],
  111: ["masad", "lahab"],
  112: ["ikhlas", "ikhlaas"],
  113: ["falaq", "falak"],
  114: ["nas"],
};

function normalizeLatin(value: string): string {
  let words = value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  const ignored = [
    "surah",
    "sura",
    "soorah",
    "soora",
    "chapter",
    "the",
    "quran",
  ];

  words = words.filter((word) => !ignored.includes(word));

  if (words.length > 1) {
    const articles = ["al", "ar", "as", "ash", "an", "at", "ad", "az"];
    if (articles.includes(words[0])) {
      words.shift();
    }
  }

  return words
    .join("")
    .replace(/q/g, "k")
    .replace(/aa/g, "a")
    .replace(/ee/g, "i")
    .replace(/ii/g, "i")
    .replace(/oo/g, "u")
    .replace(/ou/g, "u")
    .replace(/eh/g, "ah")
    .replace(/h$/g, "");
}

function normalizeArabic(value: string): string {
  return value
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/^(سورة|سوره)/, "")
    .replace(/\s/g, "");
}

function editDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) {
    return 3;
  }

  let previous = Array.from(
    { length: b.length + 1 },
    (_, index) => index
  );

  for (let i = 1; i <= a.length; i++) {
    const current = [i];

    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;

      current[j] = Math.min(
        current[j - 1] + 1,
        previous[j] + 1,
        previous[j - 1] + cost
      );
    }

    previous = current;
  }

  return previous[b.length];
}

function getMatchScore(query: string, surah: Surah): number {
  if (!query.trim()) return 1;

  const arabicQuery = normalizeArabic(query);
  const hasArabic = /[\u0600-\u06FF]/.test(query);

  if (hasArabic) {
    const arabicName = normalizeArabic(surah.name);

    if (arabicName === arabicQuery) return 1000;
    if (arabicName.includes(arabicQuery)) return 900;
    return 0;
  }

  const latinQuery = normalizeLatin(query);

  if (!latinQuery) return 0;

  if (/^\d+$/.test(latinQuery)) {
    return String(surah.number) === latinQuery ? 1000 : 0;
  }

  const candidates = [
    surah.englishName,
    surah.englishNameTranslation,
    ...(aliases[surah.number] || []),
  ].map(normalizeLatin).filter(Boolean);

  let bestScore = 0;

  for (const candidate of candidates) {
    if (candidate === latinQuery) {
      bestScore = Math.max(bestScore, 1000);
      continue;
    }

    if (candidate.startsWith(latinQuery)) {
      bestScore = Math.max(bestScore, 900);
      continue;
    }

    if (candidate.includes(latinQuery)) {
      bestScore = Math.max(bestScore, 800);
      continue;
    }

    // Chhoti spelling mistakes ko bhi identify karein.
    if (latinQuery.length >= 4) {
      const distance = editDistance(latinQuery, candidate);
      const allowed = latinQuery.length >= 8 ? 2 : 1;

      if (distance <= allowed) {
        bestScore = Math.max(bestScore, 700 - distance * 50);
      }
    }
  }

  return bestScore;
}

export default function SurahSearch({ surahs }: Props) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");

  const matchedSurahs = surahs
    .map((surah) => ({
      surah,
      score: getMatchScore(query, surah),
    }))
    .filter(({ surah, score }) => {
      return (
        score > 0 &&
        (filter === "All" || surah.revelationType === filter)
      );
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.surah.number - b.surah.number
    );

  const suggestions = query.trim()
    ? matchedSurahs.slice(0, 6)
    : [];

  const displayedSurahs = matchedSurahs.map((item) => item.surah);

  return (
    <div>
      <div className="mb-8 rounded-2xl border border-[#E8E3D6] bg-white p-5 shadow-sm">
        <label
          htmlFor="surah-search"
          className="mb-2 block text-sm font-semibold"
        >
          Find Any Surah
        </label>

        <input
          id="surah-search"
          type="search"
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Type any Surah name or even part of its name..."
          className="w-full rounded-xl border border-[#E8E3D6] bg-[#FAF9F4] px-4 py-4 text-base outline-none transition focus:border-[#145B45] focus:ring-2 focus:ring-[#145B45]/10"
        />

        {/* LIVE AUTOCOMPLETE SUGGESTIONS */}
        {query.trim() && (
          <div className="mt-3 overflow-hidden rounded-xl border border-[#E8E3D6] bg-white">
            <div className="border-b border-[#E8E3D6] bg-[#FAF9F4] px-4 py-3">
              <p className="text-xs font-bold tracking-wide text-[#145B45]">
                SUGGESTED SURAHS
              </p>
            </div>

            {suggestions.length > 0 ? (
              <div className="divide-y divide-[#F0EDE5]">
                {suggestions.map(({ surah, score }) => (
                  <Link
                    key={surah.number}
                    href={`/surahs/${surah.number}`}
                    className="flex items-center gap-3 p-4 transition hover:bg-[#EAF2EC]"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EAF2EC] text-sm font-bold text-[#145B45]">
                      {surah.number}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block font-bold text-[#173C32]">
                        {surah.englishName}
                      </span>
                      <span className="mt-1 block text-xs text-[#78877E]">
                        {surah.englishNameTranslation} · {surah.numberOfAyahs} Ayahs
                      </span>
                    </span>

                    <span
                      dir="rtl"
                      lang="ar"
                      className="shrink-0 text-2xl text-[#B38A3C]"
                    >
                      {surah.name}
                    </span>

                    <span className="text-sm text-[#145B45]">
                      →
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="p-5 text-center text-sm text-[#78877E]">
                No matching Surah found. Try another spelling or a different
                word.
              </p>
            )}
          </div>
        )}

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="surah-filter"
              className="mb-2 block text-sm font-semibold"
            >
              Revelation Type
            </label>

            <select
              id="surah-filter"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="w-full rounded-xl border border-[#E8E3D6] bg-[#FAF9F4] px-4 py-3 outline-none focus:border-[#145B45]"
            >
              <option value="All">All Surahs</option>
              <option value="Meccan">Meccan</option>
              <option value="Medinan">Medinan</option>
            </select>
          </div>

          <div className="flex items-end justify-between gap-3 pb-2 text-sm text-[#78877E]">
            <span>
              {displayedSurahs.length} Surahs found
            </span>

            {(query || filter !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setFilter("All");
                }}
                className="font-semibold text-[#145B45] hover:text-[#B38A3C]"
              >
                Clear Search
              </button>
            )}
          </div>
        </div>
      </div>

      {/* LIVE FILTERED SURAH CARDS */}
      {displayedSurahs.length === 0 ? (
        <div className="rounded-2xl border border-[#E8E3D6] bg-white p-10 text-center">
          <h3 className="text-lg font-bold">No Surah Found</h3>
          <p className="mt-2 text-sm text-[#78877E]">
            Try another name or spelling.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {displayedSurahs.map((surah) => (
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
                <p dir="rtl" lang="ar" className="text-2xl text-[#B38A3C]">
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
    </div>
  );
}
