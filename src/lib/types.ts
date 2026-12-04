
export interface QuranAyah {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  manzil: number;
  page: number;
  ruku: number;
  hizbQuarter: number;
  sajda?: boolean;
}

export interface QuranSurah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  revelationType: "Meccan" | "Medinan";
  numberOfAyahs: number;
  ayahs?: QuranAyah[];
}

export interface QuranReference {
  surah: number;
  ayah: number;
}

export interface QuranSearchResult {
  reference: QuranReference;
  arabicText: string;
  translation?: string;
  translator?: string;
  source?: string;
}

/* =========================================
   DUA ENCYCLOPEDIA TYPES
========================================= */

// Dua kis qisam ke source se manqool hai?
export type DuaSourceType =
  | "quran"
  | "hadith"
  | "sahaba"
  | "other"
  | "multiple";

// Hadith ki authenticity / grading
export type HadithGrading =
  | "sahih"
  | "hasan"
  | "daif"
  | "disputed"
  | "unverified";

// Sahabi ya kisi doosri shakhsiyat ki taraf nisbat
export type AttributionStatus =
  | "verified"
  | "reported"
  | "disputed"
  | "unverified";

// Hadith ka detailed reference
export interface HadithReference {
  collection: string;
  book?: string;
  chapter?: string;
  hadithNumber?: string;
  grading: HadithGrading;
  gradedBy?: string;
  referenceNote?: string;
  sourceUrl?: string;
}

// Quranic reference
export interface DuaQuranReference {
  surahNumber: number;
  surahName?: string;
  ayahStart: number;
  ayahEnd?: number;
}

// Complete Dua information
export interface Dua {
  slug: string;
  title: string;
  arabicText: string;
  transliteration?: string;
  translation?: string;

  // Existing source and reference fields
  source: string;
  reference: string;

  // New source classification
  sourceType?: DuaSourceType;

  // Detailed Quran references
  quranReferences?: DuaQuranReference[];

  // Detailed Hadith references
  hadithReferences?: HadithReference[];

  // Narrator or person associated with the Dua
  narrator?: string;

  // Attribution details for Sahaba and other narrations
  attribution?: string;
  attributionStatus?: AttributionStatus;

  // Hadith authenticity information
  authenticityNote?: string;

  // Translation information
  translationSource?: string;

  // Categories and search tags
  category?: string;
  language?: string;
  tags?: string[];
  occasions?: string[];

  // Related or alternative versions
  variantGroup?: string;
  scholarlyNote?: string;

  // Quranic ayah references used for audio recitation
  audioReferences?: string[];
}

/* =========================================
   SEARCH AND VERIFICATION TYPES
========================================= */

export interface SearchResponse {
  results: QuranSearchResult[];
  total: number;
  query: string;
}

export interface VerificationResponse {
  verified: boolean;
  message: string;
  reference?: QuranReference;
}

export type TranslationLanguage = "english" | "urdu";
