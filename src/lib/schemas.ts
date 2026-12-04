
import { z } from "zod";

// =========================================
// QURAN VALIDATION
// =========================================

export const QuranReferenceSchema = z.object({
  surah: z.number().int().min(1).max(114),
  ayah: z.number().int().min(1)
});

export const SearchQuerySchema = z.object({
  q: z.string().trim().min(1).max(200),
  language: z.enum(["arabic", "english", "urdu"]).optional()
});

export const VerificationQuerySchema = z.object({
  reference: z.string().trim().regex(/^\d{1,3}:\d{1,3}$/)
});

// =========================================
// DUA ENCYCLOPEDIA VALIDATION
// =========================================

export const DuaSourceTypeSchema = z.enum([
  "quran",
  "hadith",
  "sahaba",
  "other",
  "multiple"
]);

export const HadithGradingSchema = z.enum([
  "sahih",
  "hasan",
  "daif",
  "disputed",
  "unverified"
]);

export const AttributionStatusSchema = z.enum([
  "verified",
  "reported",
  "disputed",
  "unverified"
]);

// Quran reference validation
export const DuaQuranReferenceSchema = z.object({
  surahNumber: z.number().int().min(1).max(114),
  surahName: z.string().optional(),
  ayahStart: z.number().int().min(1),
  ayahEnd: z.number().int().min(1).optional()
}).refine(
  (data) =>
    data.ayahEnd === undefined || data.ayahEnd >= data.ayahStart,
  {
    message: "Ending Ayah cannot be before starting Ayah",
    path: ["ayahEnd"]
  }
);

// Hadith reference validation
export const HadithReferenceSchema = z.object({
  collection: z.string().trim().min(1),
  book: z.string().optional(),
  chapter: z.string().optional(),
  hadithNumber: z.string().optional(),
  grading: HadithGradingSchema,
  gradedBy: z.string().optional(),
  referenceNote: z.string().optional(),
  sourceUrl: z.string().url().optional()
});

// Main Dua validation
export const DuaSchema = z.object({
  // Existing fields
  slug: z.string().trim().min(1),
  title: z.string().trim().min(1),
  arabicText: z.string().trim().min(1),
  transliteration: z.string().optional(),
  translation: z.string().optional(),
  source: z.string().trim().min(1),
  reference: z.string().trim().min(1),
  category: z.string().optional(),
  language: z.string().optional(),

  // New source information
  sourceType: DuaSourceTypeSchema.optional(),

  // Detailed references
  quranReferences: z.array(DuaQuranReferenceSchema).optional(),
  hadithReferences: z.array(HadithReferenceSchema).optional(),

  // Narrator and attribution
  narrator: z.string().optional(),
  attribution: z.string().optional(),
  attributionStatus: AttributionStatusSchema.optional(),

  // Authenticity and translation notes
  authenticityNote: z.string().optional(),
  translationSource: z.string().optional(),

  // Search and organization
  tags: z.array(z.string()).optional(),
  occasions: z.array(z.string()).optional(),

  // Variants and scholarly information
  variantGroup: z.string().optional(),
  scholarlyNote: z.string().optional(),

  // Audio references
  audioReferences: z.array(
    z.string().regex(/^\d{1,3}:\d{1,3}$/)
  ).optional()
});

export const DuaListSchema = z.array(DuaSchema);
