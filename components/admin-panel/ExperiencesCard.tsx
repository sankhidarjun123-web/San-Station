"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { ExperiencePanelData } from "../../features/AdminPanel/types";
import Icon from "./Icon";
import Popup from "./Popup";
import SectionCard from "./SectionCard";

const inputClass = "mt-1.5 block w-full rounded-xl border border-violet-200/15 bg-[#090b1b]/80 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-violet-300/50 disabled:cursor-not-allowed disabled:opacity-50";
const labelClass = "block text-sm font-medium text-slate-200";
const imageTypes = "image/jpeg,image/png,image/webp,image/gif";

function dateForInput(value: string | null | undefined) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

function responseMessage(result: unknown, fallback: string) {
  return typeof result === "object" && result !== null && "message" in result && typeof result.message === "string"
    ? result.message
    : fallback;
}

function ExperienceForm({ experience, onClose, onSaved }: { experience: ExperiencePanelData | null; onClose: () => void; onSaved: () => void }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [imageName, setImageName] = useState("");
  const [isCurrent, setIsCurrent] = useState(experience?.timeline.isCurrent ?? false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");

    try {
      const data = new FormData(event.currentTarget);
      const technologyLines = String(data.get("technology_learned") ?? "")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
      const technology_learned = technologyLines.map((line) => {
        const separator = line.indexOf("|");
        if (separator < 1 || separator === line.length - 1) {
          throw new Error("Enter each technology as: name | image URL");
        }
        return { tech: line.slice(0, separator).trim(), images: line.slice(separator + 1).trim() };
      });

      const startDate = String(data.get("startDate") ?? "");
      const endDate = String(data.get("endDate") ?? "");
      const start = new Date(`${startDate}T00:00:00.000Z`);
      const end = endDate ? new Date(`${endDate}T00:00:00.000Z`) : null;
      if (!startDate || Number.isNaN(start.getTime())) throw new Error("Enter a valid start date");
      if (!isCurrent && (!endDate || !end || Number.isNaN(end.getTime()))) throw new Error("Enter an end date or mark this experience as current");

      const documentPublicId = String(data.get("document_public_id") ?? "").trim();
      const documentUrl = String(data.get("document_file_url") ?? "").trim();
      if (Boolean(documentPublicId) !== Boolean(documentUrl)) {
        throw new Error("Enter both attached document fields or leave both blank");
      }

      const payload = new FormData();
      payload.append("company_name", String(data.get("company_name") ?? "").trim());
      payload.append("position", String(data.get("position") ?? "").trim());
      payload.append("description", String(data.get("description") ?? "").trim());
      payload.append("work_mode", String(data.get("work_mode") ?? ""));
      payload.append("employmentType", String(data.get("employmentType") ?? ""));
      payload.append("timeline", JSON.stringify({
        startDate: start.toISOString(),
        endDate: isCurrent ? null : end?.toISOString() ?? null,
        isCurrent,
      }));
      payload.append("technology_learned", JSON.stringify(technology_learned));
      payload.append("attached_documents", JSON.stringify(documentPublicId && documentUrl
        ? { public_id: documentPublicId, file_url: documentUrl }
        : null));
      const image = data.get("image");
      if (image instanceof File && image.size > 0) payload.append("image", image);

      const response = await fetch(experience ? `/api/experiences/${experience._id}` : "/api/experiences", {
        method: experience ? "PATCH" : "POST",
        body: payload,
      });
      const result: unknown = await response.json();
      if (!response.ok) throw new Error(responseMessage(result, "Unable to save experience"));
      onSaved();
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : "Unable to save experience");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClass}>Position
          <input name="position" type="text" required maxLength={160} defaultValue={experience?.position ?? ""} placeholder="Full Stack Developer" className={inputClass} />
        </label>
        <label className={labelClass}>Company
          <input name="company_name" type="text" required maxLength={160} defaultValue={experience?.company_name ?? ""} placeholder="Company name" className={inputClass} />
        </label>
      </div>

      <label className={labelClass}>Description
        <textarea name="description" required maxLength={2000} rows={5} defaultValue={experience?.description ?? ""} className={`${inputClass} resize-y`} />
        <span className="mt-1 block text-xs text-slate-500">Up to 2000 characters.</span>
      </label>

      <label className={labelClass}>Experience image
        <input name="image" type="file" accept={imageTypes} required={!experience} onChange={(event) => setImageName(event.currentTarget.files?.[0]?.name ?? "")} className="mt-1.5 block w-full cursor-pointer rounded-xl border border-violet-200/15 bg-[#090b1b]/80 p-2 text-sm text-slate-300 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-violet-500/20 file:px-3 file:py-2 file:text-violet-100" />
        <span className="mt-1 block text-xs text-slate-500">JPEG, PNG, WebP, or GIF. {experience ? "Choose a file to replace the current image." : "Required."}</span>
        {imageName && <span className="mt-1 block truncate text-xs text-violet-200">Selected: {imageName}</span>}
        {experience && !imageName && <img src={experience.image.file_url} alt={`${experience.company_name} experience`} className="mt-2 h-16 w-16 rounded-lg border border-violet-200/15 bg-slate-900 object-cover" />}
      </label>

      <fieldset className="space-y-3 rounded-xl border border-violet-200/10 p-3">
        <legend className="px-1 text-sm font-medium text-slate-200">Timeline</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={labelClass}>Start date
            <input name="startDate" type="date" required defaultValue={dateForInput(experience?.timeline.startDate)} className={inputClass} />
          </label>
          <label className={`${labelClass} ${isCurrent ? "opacity-50" : ""}`}>End date
            <input name="endDate" type="date" required={!isCurrent} disabled={isCurrent} defaultValue={dateForInput(experience?.timeline.endDate)} className={inputClass} />
          </label>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-200">
          <input type="checkbox" checked={isCurrent} onChange={(event) => setIsCurrent(event.currentTarget.checked)} className="accent-violet-400" />
          This experience is current
        </label>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClass}>Work mode
          <select name="work_mode" required defaultValue={experience?.work_mode ?? "remote"} className={inputClass}>
            <option value="remote">Remote</option>
            <option value="on-site">On-site</option>
            <option value="hybrid">Hybrid</option>
          </select>
        </label>
        <label className={labelClass}>Employment type
          <select name="employmentType" required defaultValue={experience?.employmentType ?? "full-time"} className={inputClass}>
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
            <option value="internship">Internship</option>
          </select>
        </label>
      </div>

      <label className={labelClass}>Technology learned
        <textarea name="technology_learned" rows={4} defaultValue={experience?.technology_learned.map(({ tech, images }) => `${tech} | ${images}`).join("\n") ?? ""} placeholder="React | https://example.com/react.svg" className={`${inputClass} resize-y font-mono text-xs`} />
        <span className="mt-1 block text-xs text-slate-500">One per line: technology name | image URL. Leave blank for none.</span>
      </label>

      <fieldset className="space-y-3 rounded-xl border border-violet-200/10 p-3">
        <legend className="px-1 text-sm font-medium text-slate-200">Attached document <span className="font-normal text-slate-500">(optional)</span></legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={labelClass}>Cloudinary public ID
            <input name="document_public_id" defaultValue={experience?.attached_documents?.public_id ?? ""} className={inputClass} />
          </label>
          <label className={labelClass}>Document URL
            <input name="document_file_url" type="url" defaultValue={experience?.attached_documents?.file_url ?? ""} placeholder="https://..." className={inputClass} />
          </label>
        </div>
        <p className="text-xs text-slate-500">Provide both values to save a document reference, or leave both blank to remove it.</p>
      </fieldset>

      {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
      <div className="flex justify-end gap-3 border-t border-violet-200/10 pt-4">
        <button type="button" disabled={saving} onClick={onClose} className="cursor-pointer rounded-xl border border-violet-200/20 px-4 py-2.5 text-sm text-slate-200 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-60">Cancel</button>
        <button type="submit" disabled={saving} className="cursor-pointer rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60">{saving ? "Saving..." : experience ? "Save changes" : "Create experience"}</button>
      </div>
    </form>
  );
}

export default function ExperiencesCard({ experiences }: { experiences: ExperiencePanelData[] }) {
  const router = useRouter();
  const [editingExperience, setEditingExperience] = useState<ExperiencePanelData | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ExperiencePanelData | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  function openCreate() {
    setEditingExperience(null);
    setIsFormOpen(true);
  }

  function openEdit(experience: ExperiencePanelData) {
    setEditingExperience(experience);
    setIsFormOpen(true);
  }

  async function deleteExperience() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError("");
    try {
      const response = await fetch(`/api/experiences/${deleteTarget._id}`, { method: "DELETE" });
      const result: unknown = await response.json();
      if (response.status === 502) router.refresh();
      if (!response.ok) throw new Error(responseMessage(result, "Unable to delete experience"));
      setDeleteTarget(null);
      router.refresh();
    } catch (cause: unknown) {
      setDeleteError(cause instanceof Error ? cause.message : "Unable to delete experience");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <SectionCard id="experiences" title={`Experiences (${experiences.length})`} subtitle="Manage your work experience, internships and other engagements." icon="briefcase" action={
        <button type="button" onClick={openCreate} className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-violet-300/25 px-3 py-2 text-xs font-medium text-violet-200 transition hover:bg-violet-400/10"><Icon name="plus" className="h-4 w-4" />Add Experience</button>
      }>
        {experiences.length === 0
          ? <p className="py-6 text-center text-sm text-slate-400">No experiences yet. Add one to get started.</p>
          : <div className="grid gap-3 md:grid-cols-2">
              {experiences.map((experience) => (
                <article key={experience._id} className="flex min-w-0 gap-3 rounded-xl border border-violet-200/20 bg-white/[.025] p-3">
                  <img src={experience.image.file_url} alt={`${experience.company_name} experience`} loading="lazy" className="h-12 w-12 shrink-0 rounded-xl bg-slate-900 object-cover" />
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold text-white" title={experience.position}>{experience.position}</h3>
                    <p className="mt-1 truncate text-xs text-slate-300" title={experience.company_name}>{experience.company_name}</p>
                    <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-slate-400">
                      <Icon name="calendar" className="h-3.5 w-3.5" />
                      {new Date(experience.timeline.startDate).toLocaleDateString()} – {experience.timeline.isCurrent ? "Present" : experience.timeline.endDate ? new Date(experience.timeline.endDate).toLocaleDateString() : "Not set"}
                      <span className="rounded-full bg-violet-300/10 px-2 py-0.5 text-violet-200">{experience.work_mode}</span>
                    </p>
                    <div className="mt-2 flex justify-end gap-1 border-t border-violet-200/10 pt-2">
                      <button type="button" onClick={() => openEdit(experience)} aria-label={`Edit ${experience.position} at ${experience.company_name}`} title="Edit experience" className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-slate-300 transition hover:bg-violet-400/10 hover:text-violet-100"><Icon name="edit" className="h-4 w-4" /></button>
                      <button type="button" onClick={() => { setDeleteTarget(experience); setDeleteError(""); }} aria-label={`Delete ${experience.position} at ${experience.company_name}`} title="Delete experience" className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-slate-300 transition hover:bg-rose-400/10 hover:text-rose-200"><Icon name="close" className="h-4 w-4" /></button>
                    </div>
                  </div>
                </article>
              ))}
            </div>}
      </SectionCard>

      <Popup open={isFormOpen} title={editingExperience ? "Edit Experience" : "Add Experience"} onClose={() => setIsFormOpen(false)}>
        <ExperienceForm key={editingExperience?._id ?? "new-experience"} experience={editingExperience} onClose={() => setIsFormOpen(false)} onSaved={() => { setIsFormOpen(false); router.refresh(); }} />
      </Popup>

      <Popup open={deleteTarget !== null} title="Delete Experience" onClose={() => { if (!deleting) { setDeleteTarget(null); setDeleteError(""); } }}>
        <div className="space-y-5">
          <p className="text-sm text-slate-200">Delete <span className="font-semibold text-white">{deleteTarget?.position}</span> at <span className="font-semibold text-white">{deleteTarget?.company_name}</span> and its experience image?</p>
          {deleteError && <p role="alert" className="text-sm text-rose-300">{deleteError}</p>}
          <div className="flex justify-end gap-3 border-t border-violet-200/10 pt-4">
            <button type="button" disabled={deleting} onClick={() => { setDeleteTarget(null); setDeleteError(""); }} className="cursor-pointer rounded-xl border border-violet-200/20 px-4 py-2.5 text-sm text-slate-200 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-60">Cancel</button>
            <button type="button" disabled={deleting} onClick={deleteExperience} className="cursor-pointer rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-60">{deleting ? "Deleting..." : "Delete experience"}</button>
          </div>
        </div>
      </Popup>
    </>
  );
}
