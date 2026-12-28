"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { SkillPanelData } from "../../features/AdminPanel/types";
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

export default function SkillsCard({ skills }: { skills: SkillPanelData[] }) {
  const router = useRouter();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function addSkill(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    const form = event.currentTarget;
    const data = new FormData(form);

    try {
      const response = await fetch("/api/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: String(data.get("image") ?? "").trim(),
          name: String(data.get("name") ?? "").trim(),
        }),
      });
      const result: unknown = await response.json();
      if (!response.ok) throw new Error(responseMessage(result, "Unable to add skill"));
      setIsFormOpen(false);
      router.refresh();
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : "Unable to add skill");
    } finally {
      setSaving(false);
    }
  }

  async function deleteSkill(skill: SkillPanelData) {
    if (deletingId) return;
    setDeletingId(skill._id);
    setError("");
    try {
      const response = await fetch(`/api/skills/${skill._id}`, { method: "DELETE" });
      const result: unknown = await response.json();
      if (!response.ok) throw new Error(responseMessage(result, "Unable to delete skill"));
      router.refresh();
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : "Unable to delete skill");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <SectionCard id="skills" title={`Skills (${skills.length})`} subtitle="Manage your skill set and keep it up to date." icon="code" action={
        <button type="button" onClick={() => { setError(""); setIsFormOpen(true); }} className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-violet-300/25 px-3 py-2 text-xs font-medium text-violet-200 transition hover:bg-violet-400/10"><Icon name="plus" className="h-4 w-4" />Add Skill</button>
      }>
        {skills.length === 0
          ? <p className="py-6 text-center text-sm text-slate-400">No skills yet. Add a skill to get started.</p>
          : <div className="flex flex-wrap gap-3">
              {skills.map((skill) => (
                <article key={skill._id} className="relative flex min-w-0 items-center gap-3 rounded-xl border border-violet-200/20 bg-white/[.025] py-2 pl-2.5 pr-9 transition hover:border-violet-200/50">
                  <img src={skill.image} alt="" loading="lazy" className="h-10 w-10 shrink-0 rounded-lg bg-slate-900 object-contain p-1" />
                  <span className="max-w-36 truncate text-sm font-medium text-white" title={skill.name}>{skill.name}</span>
                  <button type="button" onClick={() => deleteSkill(skill)} disabled={deletingId !== null} aria-label={`Delete ${skill.name}`} title={`Delete ${skill.name}`} className="absolute right-1 top-1 grid h-7 w-7 cursor-pointer place-items-center rounded-lg text-slate-400 transition hover:bg-rose-400/10 hover:text-rose-200 disabled:cursor-not-allowed disabled:opacity-50">
                    <Icon name="close" className="h-4 w-4" />
                  </button>
                </article>
              ))}
            </div>}
        {error && !isFormOpen && <p role="alert" className="mt-3 text-sm text-rose-300">{error}</p>}
      </SectionCard>

      <Popup open={isFormOpen} title="Add Skill" onClose={() => { if (!saving) setIsFormOpen(false); }}>
        <form onSubmit={addSkill} className="space-y-4">
          <label className={labelClass}>Skill name
            <input name="name" type="text" required maxLength={80} placeholder="TypeScript" className={inputClass} />
          </label>
          <label className={labelClass}>Image URL
            <input name="image" type="url" required placeholder="https://example.com/typescript.svg" className={inputClass} />
          </label>
          {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
          <div className="flex justify-end gap-3 border-t border-violet-200/10 pt-4">
            <button type="button" disabled={saving} onClick={() => setIsFormOpen(false)} className="cursor-pointer rounded-xl border border-violet-200/20 px-4 py-2.5 text-sm text-slate-200 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-60">Cancel</button>
            <button type="submit" disabled={saving} className="cursor-pointer rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60">{saving ? "Adding…" : "Add Skill"}</button>
          </div>
        </form>
      </Popup>
    </>
  );
}
