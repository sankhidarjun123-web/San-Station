"use client";

import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import type { ProjectPanelData } from "../../features/AdminPanel/types";
import Icon from "./Icon";
import Popup from "./Popup";
import SectionCard from "./SectionCard";

const inputClass = "mt-1.5 block w-full rounded-xl border border-violet-200/15 bg-[#090b1b]/80 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-violet-300/50";
const labelClass = "block text-sm font-medium text-slate-200";
const imageTypes = "image/jpeg,image/png,image/webp,image/gif";

function dateForInput(value: string | null | undefined) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

function ProjectForm({ project, onClose, onSaved }: { project: ProjectPanelData | null; onClose: () => void; onSaved: () => void }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [imageName, setImageName] = useState("");
  const [isCurrent, setIsCurrent] = useState(project?.timeline.isCurrent ?? true);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");

    try {
      const form = event.currentTarget;
      const data = new FormData(form);
      const image = data.get("image");
      const techLines = String(data.get("tech_stack") ?? "")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
      const tech_stack = techLines.map((line) => {
        const separator = line.indexOf("|");
        if (separator < 1 || separator === line.length - 1) {
          throw new Error("Enter each technology as: name | image URL");
        }
        return { tech: line.slice(0, separator).trim(), images: line.slice(separator + 1).trim() };
      });
      const startDate = String(data.get("startDate") ?? "");
      const endDate = String(data.get("endDate") ?? "");
      const payload = new FormData();
      payload.append("name", String(data.get("name") ?? "").trim());
      payload.append("short_description", String(data.get("short_description") ?? "").trim());
      payload.append("description", String(data.get("description") ?? "").trim());
      payload.append("tech_stack", JSON.stringify(tech_stack));
      payload.append("timeline", JSON.stringify({
        startDate: new Date(`${startDate}T00:00:00.000Z`).toISOString(),
        endDate: isCurrent || !endDate ? null : new Date(`${endDate}T00:00:00.000Z`).toISOString(),
        isCurrent,
      }));
      payload.append("github_url", String(data.get("github_url") ?? "").trim());
      payload.append("live_url", String(data.get("live_url") ?? "").trim());
      if (image instanceof File && image.size > 0) payload.append("image", image);

      const response = await fetch(project ? `/api/projects/${project._id}` : "/api/projects", {
        method: project ? "PATCH" : "POST",
        body: payload,
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message = typeof result === "object" && result !== null && "message" in result && typeof result.message === "string"
          ? result.message
          : "Unable to save project";
        throw new Error(message);
      }

      onSaved();
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : "Unable to save project");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClass}>Project name
          <input name="name" required maxLength={120} defaultValue={project?.name ?? ""} className={inputClass} />
        </label>
        <label className={labelClass}>Short description
          <input name="short_description" required maxLength={50} defaultValue={project?.short_description ?? ""} className={inputClass} />
          <span className="mt-1 block text-xs text-slate-500">Up to 50 characters. This appears in the project list.</span>
        </label>
      </div>

      <label className={labelClass}>Description
        <textarea name="description" required maxLength={500} rows={4} defaultValue={project?.description ?? ""} className={`${inputClass} resize-y`} />
        <span className="mt-1 block text-xs text-slate-500">Up to 500 characters.</span>
      </label>

      <label className={labelClass}>Project image
        <input name="image" type="file" accept={imageTypes} required={!project} onChange={(event: ChangeEvent<HTMLInputElement>) => setImageName(event.currentTarget.files?.[0]?.name ?? "")} className="mt-1.5 block w-full cursor-pointer rounded-xl border border-violet-200/15 bg-[#090b1b]/80 p-2 text-sm text-slate-300 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-violet-500/20 file:px-3 file:py-2 file:text-violet-100" />
        <span className="mt-1 block text-xs text-slate-500">JPEG, PNG, WebP, or GIF. {project ? "Choose a file to replace the current image." : "Required."}</span>
        {imageName && <span className="mt-1 block truncate text-xs text-violet-200">Selected: {imageName}</span>}
        {project && !imageName && <span className="mt-1 block truncate text-xs text-slate-400">Current image: {project.image.public_id.split("/").pop()}</span>}
      </label>

      <label className={labelClass}>Technology stack
        <textarea name="tech_stack" rows={3} defaultValue={project?.tech_stack.map(({ tech, images }) => `${tech} | ${images}`).join("\n") ?? ""} placeholder="React | https://example.com/react.svg" className={`${inputClass} resize-y font-mono text-xs`} />
        <span className="mt-1 block text-xs text-slate-500">One per line: technology name | image URL. Leave blank for none.</span>
      </label>

      <fieldset className="space-y-3 rounded-xl border border-violet-200/10 p-3">
        <legend className="px-1 text-sm font-medium text-slate-200">Project timeline</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={labelClass}>Start date
            <input name="startDate" type="date" required defaultValue={dateForInput(project?.timeline.startDate) || dateForInput(new Date().toISOString())} className={inputClass} />
          </label>
          <label className={`${labelClass} ${isCurrent ? "opacity-50" : ""}`}>End date
            <input name="endDate" type="date" disabled={isCurrent} defaultValue={dateForInput(project?.timeline.endDate)} className={inputClass} />
          </label>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-200">
          <input type="checkbox" checked={isCurrent} onChange={(event) => setIsCurrent(event.currentTarget.checked)} className="accent-violet-400" />
          This project is ongoing
        </label>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClass}>GitHub URL
          <input name="github_url" type="url" required defaultValue={project?.github_url ?? ""} placeholder="https://github.com/..." className={inputClass} />
        </label>
        <label className={labelClass}>Live URL <span className="font-normal text-slate-500">(optional)</span>
          <input name="live_url" type="url" defaultValue={project?.live_url ?? ""} placeholder="https://..." className={inputClass} />
        </label>
      </div>

      {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
      <div className="flex justify-end gap-3 border-t border-violet-200/10 pt-4">
        <button type="button" disabled={saving} onClick={onClose} className="cursor-pointer rounded-xl border border-violet-200/20 px-4 py-2.5 text-sm text-slate-200 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-60">Cancel</button>
        <button type="submit" disabled={saving} className="cursor-pointer rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60">{saving ? "Saving…" : project ? "Save changes" : "Create project"}</button>
      </div>
    </form>
  );
}

export default function ProjectsCard({ projects }: { projects: ProjectPanelData[] }) {
  const router = useRouter();
  const [editingProject, setEditingProject] = useState<ProjectPanelData | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectPanelData | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  function openCreate() {
    setEditingProject(null);
    setIsFormOpen(true);
  }

  function openEdit(project: ProjectPanelData) {
    setEditingProject(project);
    setIsFormOpen(true);
  }

  async function deleteProject() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError("");
    try {
      const response = await fetch(`/api/projects/${deleteTarget._id}`, { method: "DELETE" });
      const result: unknown = await response.json();
      if (response.status === 502) router.refresh();
      if (!response.ok) {
        const message = typeof result === "object" && result !== null && "message" in result && typeof result.message === "string"
          ? result.message
          : "Unable to delete project";
        throw new Error(message);
      }
      setDeleteTarget(null);
      router.refresh();
    } catch (cause: unknown) {
      setDeleteError(cause instanceof Error ? cause.message : "Unable to delete project");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <SectionCard id="projects" title={`Projects (${projects.length})`} subtitle="Manage your projects, add new ones or update existing projects." icon="layers" action={
        <button type="button" onClick={openCreate} className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-violet-300/25 px-3 py-2 text-xs font-medium text-violet-200 transition hover:bg-violet-400/10"><Icon name="plus" className="h-4 w-4" />Add Project</button>
      }>
        {projects.length === 0
          ? <p className="py-6 text-center text-sm text-slate-400">No projects yet. Add a project to get started.</p>
          : <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {projects.map((project) => (
                <article key={project._id} className="group min-w-0 overflow-hidden rounded-xl border border-violet-200/20 bg-[#0b0d20] transition hover:border-violet-200/50">
                  <div className="h-24 overflow-hidden bg-slate-900">
                    <img src={project.image.file_url} alt={project.name} loading="lazy" className="h-full w-full object-cover opacity-80 transition duration-300 group-hover:scale-105 group-hover:opacity-100" />
                  </div>
                  <div className="p-3">
                    <p className="truncate text-xs font-semibold text-white sm:text-sm" title={project.name}>{project.name}</p>
                    <p className="mt-1 truncate text-[10px] text-slate-400" title={project.short_description}>{project.short_description}</p>
                    <div className="mt-3 flex justify-end gap-1 border-t border-violet-200/10 pt-2">
                      <button type="button" onClick={() => openEdit(project)} aria-label={`Edit ${project.name}`} title="Edit project" className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-slate-300 transition hover:bg-violet-400/10 hover:text-violet-100"><Icon name="edit" className="h-4 w-4" /></button>
                      <button type="button" onClick={() => { setDeleteTarget(project); setDeleteError(""); }} aria-label={`Delete ${project.name}`} title="Delete project" className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-slate-300 transition hover:bg-rose-400/10 hover:text-rose-200"><Icon name="trash" className="h-4 w-4" /></button>
                    </div>
                  </div>
                </article>
              ))}
            </div>}
      </SectionCard>

      <Popup open={isFormOpen} title={editingProject ? "Edit Project" : "Add Project"} onClose={() => setIsFormOpen(false)}>
        <ProjectForm key={editingProject?._id ?? "new-project"} project={editingProject} onClose={() => setIsFormOpen(false)} onSaved={() => { setIsFormOpen(false); router.refresh(); }} />
      </Popup>

      <Popup open={deleteTarget !== null} title="Delete Project" onClose={() => { if (!deleting) { setDeleteTarget(null); setDeleteError(""); } }}>
        <div className="space-y-5">
          <p className="text-sm text-slate-200">Delete <span className="font-semibold text-white">{deleteTarget?.name}</span> and its project image?</p>
          {deleteError && <p role="alert" className="text-sm text-rose-300">{deleteError}</p>}
          <div className="flex justify-end gap-3 border-t border-violet-200/10 pt-4">
            <button type="button" disabled={deleting} onClick={() => { setDeleteTarget(null); setDeleteError(""); }} className="cursor-pointer rounded-xl border border-violet-200/20 px-4 py-2.5 text-sm text-slate-200 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-60">Cancel</button>
            <button type="button" disabled={deleting} onClick={deleteProject} className="cursor-pointer rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-60">{deleting ? "Deleting…" : "Delete project"}</button>
          </div>
        </div>
      </Popup>
    </>
  );
}
