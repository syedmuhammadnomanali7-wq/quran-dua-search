
import { NextRequest, NextResponse } from "next/server";
import { normalizeSearchText } from "@/lib/arabic-normalize";
import { checkRateLimit } from "@/lib/rate-limit";

const API = "https://api.alquran.cloud/v1";

const EDITIONS = {
  ar: "quran-uthmani",
  en: "en.sahih",
  ur: "ur.jalandhry",
} as const;

type Language = keyof typeof EDITIONS;

interface ApiSurahInfo {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
}

interface ApiAyah {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  page: number;
  surah?: ApiSurahInfo;
}

interface ApiSurah extends ApiSurahInfo {
  ayahs?: ApiAyah[];
}

interface ApiMatch extends ApiAyah {
  surah: ApiSurahInfo;
}

interface ApiResponse<T> {
  code: number;
  status: string;
  data: T;
}

interface SearchData {
  count: number;
  matches: ApiMatch[];
}

interface QuranData {
  surahs: ApiSurah[];
}

interface SearchResult {
  reference: {
    surah: number;
    ayah: number;
  };
  surahName: string;
  arabicText: string;
  translationEn: string | null;
  translationUr: string | null;
  juz: number;
  page: number;
}

function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    headers: { Accept: "application/json" },
    next: { revalidate: 86400 },
  });

  if (!response.ok) {
    throw new Error(`Quran service returned status ${response.status}.`);
  }

  const result = (await response.json()) as ApiResponse<T>;

  if (result.code !== 200 || result.data == null) {
    throw new Error("Quran data could not be retrieved.");
  }

  return result.data;
}

function detectLanguage(query: string): Language {
  if (/[ٹڈڑںھہپچژگ]/u.test(query)) {
    return "ur";
  }

  if (/[\u0600-\u06FF]/u.test(query)) {
    return "ar";
  }

  return "en";
}

function toEnglishDigits(value: string): string {
  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";

  return value
    .replace(/[٠-٩]/g, (digit) =>
      String(arabicDigits.indexOf(digit))
    )
    .replace(/[۰-۹]/g, (digit) =>
      String(persianDigits.indexOf(digit))
    );
}

function simplifyName(value: string): string {
  return normalizeSearchText(value)
    .replace(/[aeiou]/g, "")
    .replace(/[^a-z0-9\u0600-\u06FF]/gu, "");
}

function cleanSurahQuery(query: string): string {
  return query
    .replace(/^(surah|sura|surat|سورۃ|سورة|سورہ)\s*/iu, "")
    .trim();
}

async function getSurahs(): Promise<ApiSurahInfo[]> {
  return apiGet<ApiSurahInfo[]>("/surah");
}

async function findSurah(
  query: string,
  surahs: ApiSurahInfo[]
): Promise<ApiSurahInfo | undefined> {
  const cleaned = cleanSurahQuery(query);
  const normalized = normalizeSearchText(cleaned);
  const simplified = simplifyName(cleaned);

  if (!normalized || normalized.length < 3) {
    return undefined;
  }

  const aliases: Record<string, number> = {
    rahman: 55,
    arrahman: 55,
    alrahman: 55,
    arrahmaan: 55,
    alrahmaan: 55,
    rehman: 55,
    rehmaan: 55,
    fatiha: 1,
    alhamd: 1,
    baqarah: 2,
    baqara: 2,
    yaseen: 36,
    yasin: 36,
    kahf: 18,
    ikhlas: 112,
    falaq: 113,
    naas: 114,
    nas: 114,
  };

  const aliasKey = normalized.replace(/[^a-z0-9]/g, "");
  const aliasNumber = aliases[aliasKey];

  if (aliasNumber) {
    return surahs.find((surah) => surah.number === aliasNumber);
  }

  return surahs.find((surah) => {
    const names = [
      surah.name,
      surah.englishName,
      surah.englishNameTranslation,
    ];

    return names.some((name) => {
      const candidate = normalizeSearchText(name);
      const simpleCandidate = simplifyName(name);

      return (
        candidate === normalized ||
        candidate.includes(normalized) ||
        normalized.includes(candidate) ||
        simpleCandidate === simplified ||
        simpleCandidate.includes(simplified)
      );
    });
  });
}

function parseAyahQuery(
  query: string,
  surahs: ApiSurahInfo[]
): { surah: ApiSurahInfo; ayah: number } | null {
  const normalizedDigits = toEnglishDigits(query).trim();

  const referenceMatch = normalizedDigits.match(
    /^(\d{1,3})\s*[:/.-]\s*(\d{1,3})$/
  );

  if (referenceMatch) {
    const surahNumber = Number(referenceMatch[1]);
    const ayahNumber = Number(referenceMatch[2]);

    const surah = surahs.find(
      (item) => item.number === surahNumber
    );

    return surah ? { surah, ayah: ayahNumber } : null;
  }

  const naturalMatch = normalizedDigits.match(
    /^(.*?)\s+(?:ayat|ayah|verse|verses|آیت|آيات|آية|آیت)\s*(\d+)$/iu
  );

  if (!naturalMatch) {
    return null;
  }

  const surahQuery = naturalMatch[1].trim();
  const ayahNumber = Number(naturalMatch[2]);

  if (!surahQuery || !Number.isInteger(ayahNumber)) {
    return null;
  }

  const cleanedQuery = cleanSurahQuery(surahQuery);
  const normalizedQuery = normalizeSearchText(cleanedQuery);
  const simpleQuery = simplifyName(cleanedQuery);

  const aliases: Record<string, number> = {
    rahman: 55,
    arrahman: 55,
    alrahman: 55,
    arrahmaan: 55,
    rehman: 55,
    rehmaan: 55,
    fatiha: 1,
    baqarah: 2,
    yasin: 36,
    yaseen: 36,
    kahf: 18,
  };

  const alias = aliases[
    normalizedQuery.replace(/[^a-z0-9]/g, "")
  ];

  if (alias) {
    const surah = surahs.find((item) => item.number === alias);
    return surah ? { surah, ayah: ayahNumber } : null;
  }

  const surah = surahs.find((item) => {
    const names = [
      item.name,
      item.englishName,
      item.englishNameTranslation,
    ];

    return names.some((name) => {
      const normalizedName = normalizeSearchText(name);
      const simpleName = simplifyName(name);

      return (
        normalizedName === normalizedQuery ||
        normalizedName.includes(normalizedQuery) ||
        simpleName === simpleQuery ||
        simpleName.includes(simpleQuery)
      );
    });
  });

  return surah ? { surah, ayah: ayahNumber } : null;
}

function formatResult(
  arabic: ApiAyah,
  surahName: string,
  surahNumber: number,
  translationEn: string | null,
  translationUr: string | null
): SearchResult {
  return {
    reference: {
      surah: surahNumber,
      ayah: arabic.numberInSurah,
    },
    surahName,
    arabicText: arabic.text,
    translationEn,
    translationUr,
    juz: arabic.juz,
    page: arabic.page,
  };
}

// Fetch Arabic, English and Urdu editions together.
async function getAyahEditions(
  surahNumber: number,
  ayahNumber: number
): Promise<SearchResult[]> {
  const data = await apiGet<ApiAyah[]>(
    `/ayah/${surahNumber}:${ayahNumber}/editions/${EDITIONS.ar},${EDITIONS.en},${EDITIONS.ur}`
  );

  const arabic = data[0];
  const english = data[1];
  const urdu = data[2];

  if (!arabic) {
    return [];
  }

  return [
    formatResult(
      arabic,
      arabic.surah?.englishName ?? `Surah ${surahNumber}`,
      surahNumber,
      english?.text ?? null,
      urdu?.text ?? null
    ),
  ];
}

async function searchReference(
  surahNumber: number,
  ayahNumber: number
): Promise<SearchResult[]> {
  if (ayahNumber < 1) {
    throw new Error("Ayah number must be greater than zero.");
  }

  return getAyahEditions(surahNumber, ayahNumber);
}

async function searchSurah(
  surahNumber: number
): Promise<SearchResult[]> {
  const data = await apiGet<ApiSurah[]>(
    `/surah/${surahNumber}/editions/${EDITIONS.ar},${EDITIONS.en},${EDITIONS.ur}`
  );

  const arabicSurah = data[0];
  const englishSurah = data[1];
  const urduSurah = data[2];

  if (!arabicSurah?.ayahs) {
    return [];
  }

  return arabicSurah.ayahs.map((ayah, index) => {
    const translationEn =
      englishSurah?.ayahs?.[index]?.text ?? null;

    const translationUr =
      urduSurah?.ayahs?.[index]?.text ?? null;

    return formatResult(
      ayah,
      arabicSurah.englishName,
      surahNumber,
      translationEn,
      translationUr
    );
  });
}

async function getQuranEdition(
  edition: string
): Promise<Map<number, ApiAyah>> {
  const quran = await apiGet<QuranData>(`/quran/${edition}`);
  const ayahsByNumber = new Map<number, ApiAyah>();

  for (const surah of quran.surahs) {
    for (const ayah of surah.ayahs ?? []) {
      ayahsByNumber.set(ayah.number, ayah);
    }
  }

  return ayahsByNumber;
}

async function searchWords(
  query: string,
  language: Language
): Promise<SearchResult[]> {
  // The selected language is used to find matching Ayat.
  const searchData = await apiGet<SearchData>(
    `/search/${encodeURIComponent(query)}/all/${EDITIONS[language]}`
  );

  const matches = searchData.matches ?? [];

  if (matches.length === 0) {
    return [];
  }

  // Retrieve all three Quran editions to show both translations
  // regardless of the language used for searching.
  const [arabicByNumber, englishByNumber, urduByNumber] =
    await Promise.all([
      getQuranEdition(EDITIONS.ar),
      getQuranEdition(EDITIONS.en),
      getQuranEdition(EDITIONS.ur),
    ]);

  return matches.slice(0, 100).flatMap((match) => {
    const arabic = arabicByNumber.get(match.number);
    const english = englishByNumber.get(match.number);
    const urdu = urduByNumber.get(match.number);

    if (!arabic) {
      return [];
    }

    return [
      formatResult(
        arabic,
        match.surah.englishName,
        match.surah.number,
        english?.text ?? null,
        urdu?.text ?? null
      ),
    ];
  });
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const query = searchParams.get("q")?.trim() ?? "";
    const requestedLanguage = searchParams.get("language");

    if (!query || query.length > 200) {
      return jsonError(
        "Please enter a search query (maximum 200 characters)."
      );
    }

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      "unknown";

    const limit = checkRateLimit(`search:${ip}`);

    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many searches. Please try again shortly." },
        {
          status: 429,
          headers: {
            "Retry-After": String(
              Math.max(
                1,
                Math.ceil((limit.resetAt - Date.now()) / 1000)
              )
            ),
          },
        }
      );
    }

    const language: Language =
      requestedLanguage === "ar" ||
      requestedLanguage === "ur" ||
      requestedLanguage === "en"
        ? requestedLanguage
        : detectLanguage(query);

    const normalizedQuery = normalizeSearchText(query);

    if (!normalizedQuery) {
      return jsonError("Please enter valid search text.");
    }

    const surahs = await getSurahs();

    let results: SearchResult[] = [];
    let searchType = "ayah";

    const specialQuery = normalizeSearchText(query)
      .replace(/[^a-z0-9]/g, "");

    // Ayat-ul-Kursi is Surah 2, Ayah 255.
    if (
      ["ayatulkursi", "ayatulkursee"].includes(specialQuery)
    ) {
      results = await searchReference(2, 255);
    } else {
      const parsedReference = parseAyahQuery(query, surahs);

      if (parsedReference) {
        if (
          parsedReference.ayah < 1 ||
          parsedReference.ayah > parsedReference.surah.numberOfAyahs
        ) {
          return jsonError(
            `${parsedReference.surah.englishName} has ${parsedReference.surah.numberOfAyahs} Ayat. Please enter a valid Ayah number.`,
            400
          );
        }

        results = await searchReference(
          parsedReference.surah.number,
          parsedReference.ayah
        );
      } else {
        const cleanedQuery = cleanSurahQuery(query);
        const matchedSurah = await findSurah(cleanedQuery, surahs);

        if (matchedSurah) {
          results = await searchSurah(matchedSurah.number);
          searchType = "surah";
        } else {
          results = await searchWords(query, language);
        }
      }
    }

    return NextResponse.json({
      query,
      language,
      searchType,
      total: results.length,
      results,
      source: "AlQuran Cloud",
      translationEditions: {
        en: "Saheeh International",
        ur: "Fateh Muhammad Jalandhry",
      },
    });
  } catch (error) {
    console.error("Quran search error:", error);

    return NextResponse.json(
      {
        error:
          "Quran search is temporarily unavailable. Please check your internet connection and try again.",
      },
      { status: 503 }
    );
  }
}
