
"use client";

import { useEffect, useState } from "react";
import type { Dua } from "@/lib/types";

interface DuaDetailsActionsProps {
  dua: Dua;
}

export default function DuaDetailsActions({
  dua,
}: DuaDetailsActionsProps) {
  const [isFavourite, setIsFavourite] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("quran-dua-favourites");

      if (saved) {
        const parsed: unknown = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setIsFavourite(parsed.includes(dua.slug));
        }
      }
    } catch (error) {
      console.error("Could not load favourites:", error);
    }

    setLoaded(true);
  }, [dua.slug]);

  function toggleFavourite() {
    try {
      const saved = localStorage.getItem("quran-dua-favourites");
      let favourites: string[] = [];

      if (saved) {
        const parsed: unknown = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          favourites = parsed.filter(
            (item): item is string => typeof item === "string"
          );
        }
      }

      let updated: string[];

      if (favourites.includes(dua.slug)) {
        updated = favourites.filter((item) => item !== dua.slug);
      } else {
        updated = [...favourites, dua.slug];
      }

      localStorage.setItem(
        "quran-dua-favourites",
        JSON.stringify(updated)
      );

      setIsFavourite(updated.includes(dua.slug));
    } catch (error) {
      console.error("Could not update favourites:", error);
      window.alert("Favourite update nahi ho saka. Dobara try karein.");
    }
  }

  async function copyDua() {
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
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Could not copy Dua:", error);
      window.alert("Dua copy nahi ho saki. Dobara try karein.");
    }
  }

  function shareDua() {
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
    <div className="mt-8 flex flex-wrap justify-center gap-3">
      <button
        type="button"
        onClick={toggleFavourite}
        disabled={!loaded}
        aria-pressed={isFavourite}
        className={`rounded-xl border px-6 py-3 text-sm font-semibold transition disabled:opacity-50 ${
          isFavourite
            ? "border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100"
            : "border-[#145B45] bg-white text-[#145B45] hover:bg-[#e9f0e9]"
        }`}
      >
        {isFavourite ? "★ Remove Favourite" : "☆ Add Favourite"}
      </button>

      <button
        type="button"
        onClick={copyDua}
        className="rounded-xl border border-[#145B45] bg-white px-6 py-3 text-sm font-semibold text-[#145B45] transition hover:bg-[#e9f0e9]"
      >
        {copied ? "✓ Copied" : "▣ Copy Dua"}
      </button>

      <button
        type="button"
        onClick={shareDua}
        className="rounded-xl bg-[#145B45] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#104634]"
      >
        ↗ Share on WhatsApp
      </button>
    </div>
  );
}
