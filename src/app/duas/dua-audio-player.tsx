
"use client";

import { useEffect, useRef, useState } from "react";

interface DuaAudioPlayerProps {
  references?: string[];
}

interface QuranAudioResponse {
  code: number;
  data?: {
    audio?: string;
  };
}

export default function DuaAudioPlayer({
  references = [],
}: DuaAudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlsRef = useRef<string[]>([]);
  const currentIndexRef = useRef(0);
  const repeatRef = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    repeatRef.current = repeat;
  }, [repeat]);

  useEffect(() => {
    const audio = new Audio();
    audioRef.current = audio;

    audio.onended = () => {
      const nextIndex = currentIndexRef.current + 1;

      if (nextIndex < audioUrlsRef.current.length) {
        currentIndexRef.current = nextIndex;
        audio.src = audioUrlsRef.current[nextIndex];
        audio.play().catch(() => {
          setPlaying(false);
          setError("Audio play nahi ho saka. Dobara try karein.");
        });
      } else if (repeatRef.current && audioUrlsRef.current.length > 0) {
        currentIndexRef.current = 0;
        audio.src = audioUrlsRef.current[0];
        audio.play().catch(() => {
          setPlaying(false);
        });
      } else {
        setPlaying(false);
        currentIndexRef.current = 0;
      }
    };

    audio.onerror = () => {
      setPlaying(false);
      setLoading(false);
      setError("Audio load nahi ho saka. Internet connection check karein.");
    };

    return () => {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      audioRef.current = null;
    };
  }, []);

  async function loadAudioUrls(): Promise<string[]> {
    const urls: string[] = [];

    for (const reference of references) {
      const response = await fetch(
        `https://api.alquran.cloud/v1/ayah/${encodeURIComponent(
          reference
        )}/ar.alafasy`
      );

      if (!response.ok) {
        throw new Error("Audio service unavailable");
      }

      const result =
        (await response.json()) as QuranAudioResponse;

      if (result.code !== 200 || !result.data?.audio) {
        throw new Error("Audio not found");
      }

      urls.push(result.data.audio);
    }

    return urls;
  }

  async function handlePlay() {
    const audio = audioRef.current;

    if (!audio || references.length === 0) {
      setError("Is Dua ka audio reference available nahi hai.");
      return;
    }

    setError("");

    if (audioUrlsRef.current.length > 0 && audio.paused) {
      try {
        await audio.play();
        setPlaying(true);
      } catch {
        setError("Audio play nahi ho saka. Dobara try karein.");
      }
      return;
    }

    if (loading) return;

    try {
      setLoading(true);

      const urls = await loadAudioUrls();
      audioUrlsRef.current = urls;
      currentIndexRef.current = 0;

      audio.src = urls[0];
      await audio.play();

      setPlaying(true);
    } catch {
      setError("Audio load nahi ho saka. Internet connection check karein.");
    } finally {
      setLoading(false);
    }
  }

  function handlePause() {
    audioRef.current?.pause();
    setPlaying(false);
  }

  function handleRepeat() {
    setRepeat((previous) => !previous);
  }

  if (references.length === 0) {
    return null;
  }

  return (
    <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-[#e7dfce] bg-[#f7f4eb] p-3">
      <button
        type="button"
        onClick={playing ? handlePause : handlePlay}
        disabled={loading}
        className="rounded-lg bg-[#145B45] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#104634] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading
          ? "Loading..."
          : playing
            ? "⏸ Pause"
            : "▶ Play Recitation"}
      </button>

      <button
        type="button"
        onClick={handleRepeat}
        aria-pressed={repeat}
        className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
          repeat
            ? "border-[#145B45] bg-[#145B45] text-white"
            : "border-[#d8cfbb] bg-white text-[#183c32] hover:bg-[#eee9dc]"
        }`}
      >
        {repeat ? "🔁 Repeat On" : "🔁 Repeat Off"}
      </button>

      <span className="text-xs text-gray-500">
        Reciter: Mishary Rashid Alafasy
      </span>

      {error && (
        <p className="w-full text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
