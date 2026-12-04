
"use client";

import { useState } from "react";

interface AyahJumpProps {
  totalAyahs: number;
}

export default function AyahJump({ totalAyahs }: AyahJumpProps) {
  const [ayahNumber, setAyahNumber] = useState("");
  const [error, setError] = useState("");

  function goToAyah() {
    const number = Number(ayahNumber);

    if (
      !ayahNumber.trim() ||
      !Number.isInteger(number) ||
      number < 1 ||
      number > totalAyahs
    ) {
      setError(`Please enter a number between 1 and ${totalAyahs}.`);
      return;
    }

    const target = document.getElementById(`ayah-${number}`);

    if (target) {
      setError("");
      target.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      setAyahNumber("");
    }
  }

  return (
    <div className="mb-6 rounded-2xl border border-[#e7dfc9] bg-white p-5 shadow-sm">
      <label
        htmlFor="ayah-number"
        className="mb-3 block text-sm font-bold text-[#183c32]"
      >
        Go to Ayah
      </label>

      <form
        className="flex flex-wrap gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          goToAyah();
        }}
      >
        <input
          id="ayah-number"
          type="number"
          min="1"
          max={totalAyahs}
          value={ayahNumber}
          onChange={(event) => {
            setAyahNumber(event.target.value);
            setError("");
          }}
          placeholder={`Enter Ayah number (1-${totalAyahs})`}
          className="min-w-0 flex-1 rounded-xl border border-[#d8d2c3] px-4 py-3 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
        />

        <button
          type="submit"
          className="rounded-xl bg-emerald-800 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
        >
          Go to Ayah →
        </button>
      </form>

      {error && (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      <p className="mt-2 text-xs text-gray-500">
        This Surah contains {totalAyahs} Ayahs.
      </p>
    </div>
  );
}
