"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import type { OwnerInfoPanelData } from "../../features/AdminPanel/types";
import ActionLink from "./ActionLink";
import Icon from "./Icon";
import Popup from "./Popup";
import SectionCard from "./SectionCard";

const MAX_PROFILE_IMAGES = 4;

function SelectedImagePreview({ file, onRemove }: { file: File; onRemove: () => void }) {
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="relative h-24 overflow-hidden rounded-xl border border-violet-200/20 bg-slate-800 sm:h-28">
      {previewUrl && <img src={previewUrl} alt={file.name} className="h-full w-full object-cover" />}
      <button type="button" onClick={onRemove} aria-label={`Remove selected ${file.name}`} className="absolute right-1.5 top-1.5 grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-slate-950/80 text-white hover:bg-rose-600">
        <Icon name="close" className="h-4 w-4" />
      </button>
      <span className="absolute inset-x-0 bottom-0 truncate bg-slate-950/75 px-2 py-1 text-[10px] text-white">{file.name}</span>
    </div>
  );
}

export function ProfileImagesCard({ images }: { images: OwnerInfoPanelData["profile_images"] }) {
  const router = useRouter();
  const [isAdding, setIsAdding] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [removeTarget, setRemoveTarget] = useState<OwnerInfoPanelData["profile_images"][number] | null>(null);
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState("");
  const exceedsLimit = images.length + selectedFiles.length > MAX_PROFILE_IMAGES;

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    setSelectedFiles((current) => [...current, ...files]);
    setUploadError("");
  }

  function closeAddPopup() {
    if (uploading) return;
    setIsAdding(false);
    setSelectedFiles([]);
    setUploadError("");
  }

  async function saveImages() {
    if (selectedFiles.length === 0 || exceedsLimit || uploading) return;
    setUploading(true);
    setUploadError("");

    try {
      const formData = new FormData();
      selectedFiles.forEach((file) => formData.append("files", file));
      const response = await fetch("/api/owner/profile-images", { method: "POST", body: formData });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message = typeof result === "object" && result !== null && "message" in result && typeof result.message === "string"
          ? result.message
          : "Unable to save profile images";
        throw new Error(message);
      }

      setIsAdding(false);
      setSelectedFiles([]);
      router.refresh();
    } catch (error: unknown) {
      setUploadError(error instanceof Error ? error.message : "Unable to save profile images");
    } finally {
      setUploading(false);
    }
  }

  async function removeImage() {
    if (!removeTarget || removing) return;
    setRemoving(true);
    setRemoveError("");
    try {
      const response = await fetch("/api/owner/profile-images", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ public_id: removeTarget.public_id }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message = typeof result === "object" && result !== null && "message" in result && typeof result.message === "string"
          ? result.message
          : "Unable to remove profile image";
        throw new Error(message);
      }

      setRemoveTarget(null);
      router.refresh();
    } catch (error: unknown) {
      setRemoveError(error instanceof Error ? error.message : "Unable to remove profile image");
    } finally {
      setRemoving(false);
    }
  }

  return (
    <>
      <SectionCard id="profile-images" title={`Profile Images (${images.length})`} icon="image">
        {images.length === 0
          ? <p className="py-5 text-center text-sm text-slate-400">No file found here</p>
          : <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 sm:pl-10">
              {images.map((image) => (
                <div key={image.public_id} className="relative h-24 overflow-hidden rounded-xl border border-violet-200/20 bg-slate-800 sm:h-28">
                  <img src={image.file_url} alt="Owner profile" loading="lazy" className="h-full w-full object-cover" />
                  <button type="button" onClick={() => { setRemoveTarget(image); setRemoveError(""); }} aria-label="Remove profile image" className="absolute right-1.5 top-1.5 grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-slate-950/80 text-white hover:bg-rose-600">
                    <Icon name="close" className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>}
        <div className="mt-4 flex justify-center border-t border-violet-200/10 pt-4">
          <button
            type="button"
            disabled={images.length >= MAX_PROFILE_IMAGES}
            onClick={() => {
              if (images.length < MAX_PROFILE_IMAGES) setIsAdding(true);
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-violet-300/35 px-4 py-2.5 text-sm font-medium text-violet-100 transition hover:bg-violet-400/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Icon name="plus" className="h-4 w-4" />Add image
          </button>
        </div>
      </SectionCard>

      <Popup open={isAdding} title="Add Profile Images" onClose={closeAddPopup}>
        <div className="space-y-4">
          {selectedFiles.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {selectedFiles.map((file, index) => (
                <SelectedImagePreview
                  key={`${file.name}-${file.lastModified}-${index}`}
                  file={file}
                  onRemove={() => setSelectedFiles((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                />
              ))}
            </div>
          )}

          <label className="block text-sm font-medium text-slate-200">
            Choose image files
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={handleFileChange} className="mt-2 block w-full cursor-pointer rounded-xl border border-violet-200/15 bg-[#090b1b]/80 p-2 text-sm text-slate-300 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-violet-500/20 file:px-3 file:py-2 file:text-violet-100" />
          </label>

          {exceedsLimit && <p role="alert" className="text-sm text-rose-300">You cannot have more than 4 displayable profile images.</p>}
          {uploadError && <p role="alert" className="text-sm text-rose-300">{uploadError}</p>}

          <div className="flex justify-end border-t border-violet-200/10 pt-4">
            <button type="button" onClick={saveImages} disabled={uploading || selectedFiles.length === 0 || exceedsLimit} className="cursor-pointer rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60">
              {uploading ? "Saving…" : "Save profile"}
            </button>
          </div>
        </div>
      </Popup>

      <Popup open={removeTarget !== null} title="Remove Profile Image" onClose={() => { if (!removing) { setRemoveTarget(null); setRemoveError(""); } }}>
        <div className="space-y-5">
          <p className="text-sm text-slate-200">Are you sure you want to remove this image?</p>
          {removeError && <p role="alert" className="text-sm text-rose-300">{removeError}</p>}
          <div className="flex justify-end gap-3 border-t border-violet-200/10 pt-4">
            <button type="button" disabled={removing} onClick={() => { setRemoveTarget(null); setRemoveError(""); }} className="cursor-pointer rounded-xl border border-violet-200/20 px-4 py-2.5 text-sm text-slate-200 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-60">Cancel</button>
            <button type="button" disabled={removing} onClick={removeImage} className="cursor-pointer rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-60">{removing ? "Removing…" : "Remove"}</button>
          </div>
        </div>
      </Popup>
    </>
  );
}

export function InterestsCard({ interests }: { interests: OwnerInfoPanelData["interests"] }) {
  if (interests.length === 0) return null;

  const symbols = ["G", "M", "R", "Mu", "</>"];
  return (
    <SectionCard id="interests" title={`Interests (${interests.length})`} icon="gamepad" action={<ActionLink href="#interests" quiet>Manage</ActionLink>}>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {interests.map((item, index) => (
          <div key={`${item.interest}-${index}`} className="flex min-h-[66px] flex-col items-center justify-center gap-1 rounded-xl border border-violet-200/15 bg-white/[.025] text-violet-200">
            {item.image.file_url
              ? <img src={item.image.file_url} alt="" className="h-7 w-7 rounded object-cover" />
              : <span className="font-mono text-base font-semibold">{symbols[index % symbols.length]}</span>}
            <span className="text-[11px] text-slate-200">{item.interest}</span>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

export function ResumeCard({ resume }: { resume: OwnerInfoPanelData["resume"] }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileName = resume?.file_name || resume?.public_id.split("/").pop() || "Resume.pdf";
  const hasResume = Boolean(resume?.file_url);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    if (file.type !== "application/pdf" || !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Choose a PDF file to continue.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/owner/resume", {
        method: hasResume ? "PATCH" : "POST",
        body: formData,
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message = typeof result === "object" && result !== null && "message" in result && typeof result.message === "string"
          ? result.message
          : "Unable to save resume";
        throw new Error(message);
      }
      router.refresh();
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : "Unable to save resume");
    } finally {
      setBusy(false);
    }
  }

  async function deleteResume() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/owner/resume", { method: "DELETE" });
      const result: unknown = await response.json();
      if (response.status === 502) router.refresh();
      if (!response.ok) {
        const message = typeof result === "object" && result !== null && "message" in result && typeof result.message === "string"
          ? result.message
          : "Unable to delete resume";
        throw new Error(message);
      }
      router.refresh();
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : "Unable to delete resume");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SectionCard id="resume" title="Resume" icon="file">
      <input ref={inputRef} type="file" accept="application/pdf,.pdf" onChange={handleFileChange} className="hidden" />
      {hasResume && resume?.file_url
        ? <div className="flex items-center gap-3 rounded-xl border border-violet-200/15 bg-white/[.035] p-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-rose-400/10 text-rose-300"><Icon name="file" className="h-6 w-6" /></div>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-white">{fileName}</p><p className="text-xs text-slate-400">PDF document</p></div>
            <a href={resume.file_url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${fileName} in a new tab`} className="rounded-md p-2 text-slate-300 hover:bg-white/5"><Icon name="external" className="h-4 w-4" /></a>
          </div>
        : <p className="py-3 text-center text-sm text-slate-400">No resume uploaded</p>}
      {error && <p role="alert" className="mt-3 text-sm text-rose-300">{error}</p>}
      <div className="mt-4 flex flex-wrap justify-center gap-2 border-t border-violet-200/10 pt-4">
        <button type="button" disabled={busy} onClick={() => { setError(""); inputRef.current?.click(); }} className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-violet-300/35 px-4 py-2.5 text-sm font-medium text-violet-100 transition hover:bg-violet-400/10 disabled:cursor-not-allowed disabled:opacity-50">
          <Icon name={hasResume ? "edit" : "plus"} className="h-4 w-4" />{busy ? "Saving…" : hasResume ? "Replace" : "Add"}
        </button>
        {hasResume && <button type="button" disabled={busy} onClick={deleteResume} className="cursor-pointer rounded-xl border border-rose-300/25 px-4 py-2.5 text-sm font-medium text-rose-200 transition hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-50">{busy ? "Working…" : "Delete"}</button>}
      </div>
    </SectionCard>
  );
}
