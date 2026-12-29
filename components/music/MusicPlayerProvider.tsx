"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

export interface PublicMusicTrack {
  id: string;
  title: string;
  artist: string;
  audioUrl: string;
  coverUrl?: string;
  duration?: number;
}

interface MusicPlayerContextValue {
  tracks: PublicMusicTrack[];
  selectedTrack: PublicMusicTrack | null;
  isPlaying: boolean;
  isLoading: boolean;
  isLibraryOpen: boolean;
  error: string;
  playTrack: (track: PublicMusicTrack) => Promise<void>;
  togglePlayback: () => Promise<void>;
  toggleLibrary: () => void;
  closeLibrary: () => void;
}

const MusicPlayerContext = createContext<MusicPlayerContextValue | null>(null);

export function useMusicPlayer() {
  const context = useContext(MusicPlayerContext);
  if (!context) throw new Error("useMusicPlayer must be used within MusicPlayerProvider");
  return context;
}

export default function MusicPlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [tracks, setTracks] = useState<PublicMusicTrack[]>([]);
  const [selectedTrack, setSelectedTrack] = useState<PublicMusicTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function loadMusic() {
      try {
        const response = await fetch("/api/music", { signal: controller.signal, cache: "no-store" });
        const result: unknown = await response.json();
        if (!response.ok || typeof result !== "object" || result === null || !("music" in result) || !Array.isArray(result.music)) {
          throw new Error("Unable to load the music library");
        }
        setTracks(result.music as PublicMusicTrack[]);
      } catch (cause: unknown) {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Unable to load the music library");
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
    void loadMusic();
    return () => controller.abort();
  }, []);

  const playTrack = useCallback(async (track: PublicMusicTrack) => {
    const audio = audioRef.current;
    if (!audio) return;
    setError("");
    setSelectedTrack(track);
    setIsLibraryOpen(false);

    try {
      const source = new URL(track.audioUrl, window.location.href).href;
      if (audio.src !== source) {
        audio.src = source;
        audio.load();
      } else if (audio.ended) {
        audio.currentTime = 0;
      }
      await audio.play();
    } catch {
      setIsPlaying(false);
      setError("Playback was blocked or this audio could not be loaded. Press play to try again.");
    }
  }, []);

  const togglePlayback = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!selectedTrack) {
      const firstTrack = tracks[0];
      if (firstTrack) await playTrack(firstTrack);
      else setError(isLoading ? "Loading music…" : "No music has been added yet.");
      return;
    }

    setError("");
    if (audio.paused) {
      try {
        await audio.play();
      } catch {
        setIsPlaying(false);
        setError("Playback was blocked or this audio could not be loaded. Press play to try again.");
      }
    } else {
      audio.pause();
    }
  }, [isLoading, playTrack, selectedTrack, tracks]);

  const toggleLibrary = useCallback(() => setIsLibraryOpen((open) => !open), []);
  const closeLibrary = useCallback(() => setIsLibraryOpen(false), []);

  const value = useMemo(() => ({
    tracks,
    selectedTrack,
    isPlaying,
    isLoading,
    isLibraryOpen,
    error,
    playTrack,
    togglePlayback,
    toggleLibrary,
    closeLibrary,
  }), [tracks, selectedTrack, isPlaying, isLoading, isLibraryOpen, error, playTrack, togglePlayback, toggleLibrary, closeLibrary]);

  return (
    <MusicPlayerContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        preload="none"
        loop
        onPlay={() => { setIsPlaying(true); setError(""); }}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onError={() => { setIsPlaying(false); setError("This audio could not be loaded."); }}
      />
    </MusicPlayerContext.Provider>
  );
}
