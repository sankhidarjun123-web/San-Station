"use client";

import { useRef, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import type { MusicPanelData } from "../../features/AdminPanel/types";
import Icon from "./Icon";
import Popup from "./Popup";
import SectionCard from "./SectionCard";

const inputClass = "mt-1.5 block w-full rounded-xl border border-violet-200/15 bg-[#090b1b]/80 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-violet-300/50";
const labelClass = "block text-sm font-medium text-slate-200";

function responseMessage(result: unknown, fallback: string) {
  return typeof result === "object" && result !== null && "message" in result && typeof result.message === "string"
    ? result.message
    : fallback;
}

function formatDuration(duration?: number) {
  if (typeof duration !== "number" || !Number.isFinite(duration) || duration < 0) return "Duration unavailable";
  const minutes = Math.floor(duration / 60);
  const seconds = Math.floor(duration % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function MusicDisc({ track, playing }: { track: MusicPanelData; playing: boolean }) {
  return (
    <motion.div
      animate={{ rotate: playing ? 360 : 0 }}
      transition={{ duration: playing ? 5 : 0.35, repeat: playing ? Infinity : 0, ease: "linear" }}
      className="relative aspect-square w-20 shrink-0 overflow-hidden rounded-full border border-white/15 bg-[repeating-radial-gradient(circle,#25263c_0_2px,#111329_3px_5px)] shadow-[0_0_24px_rgba(139,92,246,.12)] sm:w-24"
      aria-label={playing ? "Album art rotating while audio plays" : "Album art"}
    >
      {track.coverUrl && <img src={track.coverUrl} alt={`${track.title} cover`} loading="lazy" className="absolute inset-[12%] h-[76%] w-[76%] rounded-full object-cover" />}
      <span aria-hidden="true" className="absolute inset-[10%] rounded-full border border-white/10" />
      <span aria-hidden="true" className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-100/60 bg-[#111329] shadow-[0_0_0_3px_rgba(255,255,255,.12)]" />
    </motion.div>
  );
}

export default function MusicCard({ music }: { music: MusicPanelData[] }) {
  const router = useRouter();
  const audioRefs = useRef(new Map<string, HTMLAudioElement>());
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MusicPanelData | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function togglePlayback(track: MusicPanelData) {
    const audio = audioRefs.current.get(track._id);
    if (!audio) return;
    setError("");
    if (!audio.paused) {
      audio.pause();
      return;
    }
    audioRefs.current.forEach((otherAudio, id) => {
      if (id !== track._id) otherAudio.pause();
    });
    try {
      await audio.play();
    } catch {
      setError(`Unable to play “${track.title}”. The audio URL may be unavailable.`);
    }
  }

  async function addMusic(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");

    try {
      const form = event.currentTarget;
      const data = new FormData(form);
      const payload = new FormData();
      payload.append("title", String(data.get("title") ?? "").trim());
      payload.append("artist", String(data.get("artist") ?? "").trim());
      payload.append("coverUrl", String(data.get("coverUrl") ?? "").trim());
      const file = data.get("file");
      if (!(file instanceof File) || file.size === 0) throw new Error("Choose an audio file to upload");
      payload.append("file", file);

      const response = await fetch("/api/music", { method: "POST", body: payload });
      const result: unknown = await response.json();
      if (!response.ok) throw new Error(responseMessage(result, "Unable to add music"));

      setIsFormOpen(false);
      router.refresh();
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : "Unable to add music");
    } finally {
      setSaving(false);
    }
  }

  async function deleteMusic() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setError("");
    audioRefs.current.get(deleteTarget._id)?.pause();
    try {
      const response = await fetch(`/api/music/${deleteTarget._id}`, { method: "DELETE" });
      const result: unknown = await response.json();
      if (response.status === 502) router.refresh();
      if (!response.ok) throw new Error(responseMessage(result, "Unable to delete music"));
      setDeleteTarget(null);
      router.refresh();
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : "Unable to delete music");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <SectionCard
        id="music"
        title={`Music (${music.length})`}
        subtitle="Manage and preview the audio in your portfolio."
        icon="music"
        action={
          <button type="button" onClick={() => { setError(""); setIsFormOpen(true); }} className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-violet-300/25 px-3 py-2 text-xs font-medium text-violet-200 transition hover:bg-violet-400/10">
            <Icon name="plus" className="h-4 w-4" />Add Music
          </button>
        }
      >
        {music.length === 0
          ? <p className="py-6 text-center text-sm text-slate-400">No music yet. Add an audio track to get started.</p>
          : <div className="grid gap-3 sm:grid-cols-2">
              {music.map((track) => {
                const isPlaying = playingId === track._id;
                return (
                  <article key={track._id} className="flex min-w-0 items-center gap-3 rounded-xl border border-violet-200/20 bg-white/[.025] p-3 transition hover:border-violet-200/40">
                    <MusicDisc track={track} playing={isPlaying} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white" title={track.title}>{track.title}</p>
                      <p className="mt-1 truncate text-xs text-slate-400" title={track.artist}>{track.artist}</p>
                      <p className="mt-1 text-[10px] text-slate-500">{formatDuration(track.duration)}</p>
                      <audio
                        ref={(element) => {
                          if (element) audioRefs.current.set(track._id, element);
                          else audioRefs.current.delete(track._id);
                        }}
                        src={track.audioUrl}
                        preload="none"
                        onPlay={() => setPlayingId(track._id)}
                        onPause={() => setPlayingId((current) => current === track._id ? null : current)}
                        onEnded={() => setPlayingId((current) => current === track._id ? null : current)}
                      />
                    </div>
                    <div className="flex shrink-0 flex-col gap-1">
                      <button type="button" onClick={() => void togglePlayback(track)} aria-label={isPlaying ? `Pause ${track.title}` : `Play ${track.title}`} title={isPlaying ? "Pause" : "Play"} className="grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-violet-500 text-white transition hover:bg-violet-400">
                        <span aria-hidden="true" className="text-sm">{isPlaying ? "Ⅱ" : "▶"}</span>
                      </button>
                      <button type="button" onClick={() => { setDeleteTarget(track); setError(""); }} aria-label={`Delete ${track.title}`} title="Delete music" className="grid h-9 w-9 cursor-pointer place-items-center rounded-full text-slate-400 transition hover:bg-rose-400/10 hover:text-rose-200">
                        <Icon name="close" className="h-4 w-4" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>}
        {error && !isFormOpen && !deleteTarget && <p role="alert" className="mt-3 text-sm text-rose-300">{error}</p>}
      </SectionCard>

      <Popup open={isFormOpen} title="Add Music" onClose={() => { if (!saving) setIsFormOpen(false); }}>
        <form onSubmit={addMusic} className="space-y-4">
          <label className={labelClass}>Title
            <input name="title" type="text" required maxLength={160} placeholder="Track title" className={inputClass} />
          </label>
          <label className={labelClass}>Artist <span className="font-normal text-slate-500">(optional)</span>
            <input name="artist" type="text" maxLength={160} placeholder="Unknown Artist" className={inputClass} />
          </label>
          <label className={labelClass}>Audio file
            <input name="file" type="file" accept="audio/*" required className="mt-1.5 block w-full cursor-pointer rounded-xl border border-violet-200/15 bg-[#090b1b]/80 p-2 text-sm text-slate-300 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-violet-500/20 file:px-3 file:py-2 file:text-violet-100" />
            <span className="mt-1 block text-xs text-slate-500">Audio files up to 100 MB.</span>
          </label>
          <label className={labelClass}>Cover image URL <span className="font-normal text-slate-500">(optional)</span>
            <input name="coverUrl" type="url" placeholder="https://example.com/cover.jpg" className={inputClass} />
          </label>
          {error && isFormOpen && <p role="alert" className="text-sm text-rose-300">{error}</p>}
          <div className="flex justify-end gap-3 border-t border-violet-200/10 pt-4">
            <button type="button" disabled={saving} onClick={() => setIsFormOpen(false)} className="cursor-pointer rounded-xl border border-violet-200/20 px-4 py-2.5 text-sm text-slate-200 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-60">Cancel</button>
            <button type="submit" disabled={saving} className="cursor-pointer rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60">{saving ? "Uploading…" : "Add Music"}</button>
          </div>
        </form>
      </Popup>

      <Popup open={deleteTarget !== null} title="Delete Music" onClose={() => { if (!deleting) { setDeleteTarget(null); setError(""); } }}>
        <div className="space-y-5">
          <p className="text-sm text-slate-200">Delete <span className="font-semibold text-white">{deleteTarget?.title}</span> and its audio file?</p>
          {error && deleteTarget && <p role="alert" className="text-sm text-rose-300">{error}</p>}
          <div className="flex justify-end gap-3 border-t border-violet-200/10 pt-4">
            <button type="button" disabled={deleting} onClick={() => { setDeleteTarget(null); setError(""); }} className="cursor-pointer rounded-xl border border-violet-200/20 px-4 py-2.5 text-sm text-slate-200 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-60">Cancel</button>
            <button type="button" disabled={deleting} onClick={() => void deleteMusic()} className="cursor-pointer rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-60">{deleting ? "Deleting…" : "Delete music"}</button>
          </div>
        </div>
      </Popup>
    </>
  );
}
