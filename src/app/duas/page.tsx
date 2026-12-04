
import Link from "next/link";
import { DUAS } from "@/lib/duas-data";
import DuasList from "./duas-list";

export default function DuasPage() {
  return (
    <main className="min-h-screen bg-[#faf8f1] px-4 py-10 text-[#183c32]">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10 text-center">
          <Link
            href="/"
            className="mb-6 inline-block text-sm font-semibold text-[#987331] hover:underline"
          >
            ← Back to Home
          </Link>

          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#b18b43]">
            Quran & Dua
          </p>

          <h1 className="mb-3 text-4xl font-bold">
            Daily Duas
          </h1>

          <p className="mx-auto max-w-2xl text-gray-600">
            Read beautiful supplications from the Holy Quran with
            Arabic text, Roman pronunciation, Urdu translation
            and authentic Quranic references.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <span className="rounded-full bg-[#e9e2d0] px-5 py-2 text-sm font-semibold">
              {DUAS.length} Quranic Duas
            </span>

            <Link
              href="/duas/favourites"
              className="rounded-full border border-[#145B45] bg-[#145B45] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#104634]"
            >
              ★ My Favourite Duas
            </Link>
          </div>
        </header>

        <DuasList duas={DUAS} />

        <footer className="mt-12 border-t border-[#e7dfce] py-6 text-center text-sm text-gray-500">
          Quran & Dua — Read, Learn and Remember Allah.
        </footer>
      </div>
    </main>
  );
}
