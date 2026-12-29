"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMusicPlayer } from "./MusicPlayerProvider";

function CloseIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="m6 6 12 12M18 6 6 18" /></svg>;
}

function MusicIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>;
}

function durationLabel(duration?: number) {
  if (typeof duration !== "number" || !Number.isFinite(duration) || duration < 0) return "";
  return `${Math.floor(duration / 60)}:${Math.floor(duration % 60).toString().padStart(2, "0")}`;
}

function DiscArtwork({ coverUrl, title, playing, size = "large" }: { coverUrl?: string; title: string; playing: boolean; size?: "small" | "large" }) {
  const dimensions = size === "large" ? "h-14 w-14 sm:h-[62px] sm:w-[62px]" : "h-10 w-10";
  return (
    <span className={`music-player-disc relative grid ${dimensions} shrink-0 place-items-center overflow-hidden rounded-full border border-white/25 bg-[repeating-radial-gradient(circle,#34364a_0_2px,#111329_3px_5px)] shadow-[0_4px_14px_rgba(0,0,0,.35)] ${playing ? "music-player-disc--playing" : ""}`}>
      {coverUrl && <img src={coverUrl} alt={title} className="absolute inset-[10%] h-[80%] w-[80%] rounded-full object-cover" />}
      <span aria-hidden="true" className="absolute inset-[9%] rounded-full border border-white/15" />
      <span aria-hidden="true" className="relative h-3 w-3 rounded-full border border-white/70 bg-[#090b1b] shadow-[0_0_0_3px_rgba(255,255,255,.12)]" />
    </span>
  );
}

export default function FloatingMusicPlayer() {
  const {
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
  } = useMusicPlayer();

  return (
    <div className="fixed bottom-5 right-4 z-[70] sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {isLibraryOpen && (
          <motion.section
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            aria-label="Music library"
            className="absolute bottom-[calc(100%+3.5rem)] right-0 flex max-h-[min(28rem,calc(100dvh-10rem))] w-[min(21rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-violet-200/20 bg-[#0b0d1b]/95 text-white shadow-[0_24px_80px_rgba(0,0,0,.55)] backdrop-blur-xl"
          >
            <header className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-3">
              <div>
                <h2 className="text-sm font-semibold">Music library</h2>
                <p className="mt-0.5 text-[11px] text-slate-400">{tracks.length} {tracks.length === 1 ? "track" : "tracks"}</p>
              </div>
              <button type="button" onClick={closeLibrary} aria-label="Close music library" className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-white">
                <CloseIcon />
              </button>
            </header>

            {error && <p role="alert" className="mx-3 mt-3 rounded-lg border border-rose-300/15 bg-rose-400/[.08] px-3 py-2 text-xs text-rose-200">{error}</p>}
            <div className="min-h-0 overflow-y-auto p-2">
              {isLoading
                ? <p className="px-3 py-8 text-center text-xs text-slate-400">Loading music…</p>
                : tracks.length === 0
                  ? <p className="px-3 py-8 text-center text-xs leading-5 text-slate-400">There are no tracks in the library yet.</p>
                  : <ul className="space-y-1">
                      {tracks.map((track) => {
                        const active = selectedTrack?.id === track.id && isPlaying;
                        return (
                          <li key={track.id}>
                            <button type="button" onClick={() => void playTrack(track)} className={`flex w-full cursor-pointer items-center gap-3 rounded-xl p-2 text-left transition ${active ? "bg-violet-400/15" : "hover:bg-white/[.06]"}`}>
                              <DiscArtwork coverUrl={track.coverUrl} title={`${track.title} cover`} playing={active} size="small" />
                              <span className="min-w-0 flex-1">
                                <span className={`block truncate text-xs font-medium ${active ? "text-violet-100" : "text-slate-100"}`}>{track.title}</span>
                                <span className="mt-1 block truncate text-[10px] text-slate-400">{track.artist}</span>
                              </span>
                              <span className="flex shrink-0 flex-col items-end gap-1 text-[10px] text-slate-500">
                                {durationLabel(track.duration)}
                                {active && <span className="inline-flex h-3 items-end gap-0.5" aria-label="Now playing"><i className="h-1.5 w-0.5 animate-pulse rounded-full bg-violet-300" /><i className="h-3 w-0.5 animate-pulse rounded-full bg-violet-300 [animation-delay:120ms]" /><i className="h-2 w-0.5 animate-pulse rounded-full bg-violet-300 [animation-delay:240ms]" /></span>}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {error && !isLibraryOpen && <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} role="status" className="absolute bottom-[calc(100%+4rem)] right-0 w-60 rounded-xl border border-rose-300/20 bg-[#0b0d1b]/95 px-3 py-2 text-xs leading-5 text-rose-200 shadow-xl">{error}</motion.p>}

      <motion.button
        type="button"
        onClick={toggleLibrary}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.92 }}
        aria-label={isLibraryOpen ? "Close music library" : "Open music library"}
        aria-expanded={isLibraryOpen}
        className="absolute bottom-[calc(100%+0.5rem)] right-3 grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-violet-200/25 bg-[#111329]/95 text-slate-200 shadow-lg backdrop-blur transition hover:border-violet-200/50 hover:text-white"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className={`h-4 w-4 transition-transform duration-200 ${isLibraryOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 14 6-6 6 6" /></svg>
      </motion.button>

      <motion.button
        type="button"
        onClick={() => void togglePlayback()}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.93 }}
        aria-label={isPlaying ? `Pause ${selectedTrack?.title ?? "music"}` : selectedTrack ? `Play ${selectedTrack.title}` : "Play music"}
        title={selectedTrack ? `${selectedTrack.title} — ${selectedTrack.artist}` : "Open the music library"}
        className="group relative grid h-16 w-16 cursor-pointer place-items-center rounded-full border border-violet-200/35 bg-[#101222] p-1.5 shadow-[0_10px_34px_rgba(0,0,0,.45),0_0_20px_rgba(139,92,246,.18)] transition hover:border-violet-100/65 hover:shadow-[0_12px_40px_rgba(0,0,0,.5),0_0_26px_rgba(139,92,246,.3)] sm:h-[72px] sm:w-[72px]"
      >
        {selectedTrack
          ? <DiscArtwork coverUrl={selectedTrack.coverUrl} title={`${selectedTrack.title} cover`} playing={isPlaying} />
          : <span className="grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-violet-400/25 to-cyan-300/10 text-violet-100"><MusicIcon /></span>}
        <span aria-hidden="true" className="absolute -bottom-0.5 -right-0.5 grid h-7 w-7 place-items-center rounded-full border border-white/20 bg-violet-500 text-white shadow-lg">
          {isPlaying
            ? <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor"><path d="M7 5h4v14H7zm6 0h4v14h-4z" /></svg>
            : <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor"><path d="M8 5.8c0-.8.9-1.3 1.6-.9l9 5.2a1 1 0 0 1 0 1.8l-9 5.2A1.1 1.1 0 0 1 8 16.2V5.8Z" /></svg>}
        </span>
      </motion.button>
    </div>
  );
}
