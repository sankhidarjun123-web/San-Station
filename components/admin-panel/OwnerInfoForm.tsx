"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { OwnerInfoPanelData } from "../../features/AdminPanel/types";

interface OwnerInfoFormProps {
  ownerInfo: OwnerInfoPanelData;
  onSaved: () => void;
}

interface FormValues {
  full_name: string;
  description: string;
  position: string;
  location: string;
  university_name: string;
  university_cgpa: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  github_link: string;
  linkedin_link: string;
  email: string;
  contact_no: string;
  leetcode_url: string;
  interests: Array<{ interest: string; image: string }>;
}

function dateInputValue(value: string | null): string {
  return value ? value.slice(0, 10) : "";
}

function getMessage(body: unknown): string | undefined {
  if (typeof body !== "object" || body === null || !("message" in body)) return undefined;
  return typeof body.message === "string" ? body.message : undefined;
}

const inputClassName = "mt-1.5 w-full rounded-xl border border-violet-200/15 bg-[#090b1b]/80 px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-violet-300/60 focus:ring-2 focus:ring-violet-400/10";
const labelClassName = "block text-xs font-medium text-slate-300";

export default function OwnerInfoForm({ ownerInfo, onSaved }: OwnerInfoFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<FormValues>({
    full_name: ownerInfo.full_name,
    description: ownerInfo.description,
    position: ownerInfo.position,
    location: ownerInfo.location,
    university_name: ownerInfo.university.name,
    university_cgpa: ownerInfo.university.cgpa,
    start_date: dateInputValue(ownerInfo.university.timeline.startDate),
    end_date: dateInputValue(ownerInfo.university.timeline.endDate),
    is_current: ownerInfo.university.timeline.isCurrent,
    github_link: ownerInfo.github_link,
    linkedin_link: ownerInfo.linkedin_link,
    email: ownerInfo.email,
    contact_no: ownerInfo.contact_no,
    leetcode_url: ownerInfo.leetcode_url,
    interests: ownerInfo.interests.map(({ interest, image }) => ({ interest, image })),
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function update<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      const response = await fetch("/api/owner", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: values.full_name,
          description: values.description,
          position: values.position,
          location: values.location,
          university: {
            name: values.university_name,
            cgpa: values.university_cgpa,
            timeline: {
              startDate: values.start_date,
              endDate: values.is_current || !values.end_date ? null : values.end_date,
              isCurrent: values.is_current,
            },
          },
          github_link: values.github_link,
          linkedin_link: values.linkedin_link,
          email: values.email,
          contact_no: values.contact_no,
          leetcode_url: values.leetcode_url,
          interests: values.interests,
        }),
      });

      const body: unknown = await response.json();
      if (!response.ok) {
        throw new Error(getMessage(body) ?? "Unable to save owner information");
      }

      router.refresh();
      onSaved();
    } catch (caught: unknown) {
      setError(caught instanceof Error ? caught.message : "Unable to save owner information");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClassName}>Full name
          <input className={inputClassName} required value={values.full_name} onChange={(event) => update("full_name", event.target.value)} />
        </label>
        <label className={labelClassName}>Position
          <input className={inputClassName} required value={values.position} onChange={(event) => update("position", event.target.value)} />
        </label>
      </div>

      <label className={labelClassName}>Description
        <textarea className={`${inputClassName} min-h-32 resize-y`} required maxLength={10000} value={values.description} onChange={(event) => update("description", event.target.value)} />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClassName}>Location
          <input className={inputClassName} required value={values.location} onChange={(event) => update("location", event.target.value)} />
        </label>
        <label className={labelClassName}>University
          <input className={inputClassName} required value={values.university_name} onChange={(event) => update("university_name", event.target.value)} />
        </label>
        <label className={labelClassName}>CGPA
          <input className={inputClassName} required value={values.university_cgpa} onChange={(event) => update("university_cgpa", event.target.value)} />
        </label>
        <label className={labelClassName}>University start date
          <input className={inputClassName} type="date" required value={values.start_date} onChange={(event) => update("start_date", event.target.value)} />
        </label>
        <label className={labelClassName}>University end date
          <input className={inputClassName} type="date" disabled={values.is_current} value={values.end_date} onChange={(event) => update("end_date", event.target.value)} />
        </label>
        <label className="flex items-center gap-2 self-end pb-3 text-sm text-slate-300">
          <input type="checkbox" checked={values.is_current} onChange={(event) => update("is_current", event.target.checked)} className="h-4 w-4 accent-violet-500" />
          Currently studying here
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClassName}>Email
          <input className={inputClassName} type="email" required value={values.email} onChange={(event) => update("email", event.target.value)} />
        </label>
        <label className={labelClassName}>Contact number (international format)
          <input className={inputClassName} type="tel" required pattern="\+[1-9][0-9]{7,14}" value={values.contact_no} onChange={(event) => update("contact_no", event.target.value)} />
        </label>
        <label className={labelClassName}>GitHub URL
          <input className={inputClassName} type="url" required value={values.github_link} onChange={(event) => update("github_link", event.target.value)} />
        </label>
        <label className={labelClassName}>LinkedIn URL
          <input className={inputClassName} type="url" required value={values.linkedin_link} onChange={(event) => update("linkedin_link", event.target.value)} />
        </label>
        <label className={labelClassName}>LeetCode URL
          <input className={inputClassName} type="url" required value={values.leetcode_url} onChange={(event) => update("leetcode_url", event.target.value)} />
        </label>
      </div>

      <fieldset className="space-y-3 border-t border-violet-200/10 pt-4">
        <div className="flex items-center justify-between gap-3">
          <legend className="text-sm font-semibold text-slate-100">Interests</legend>
          <button type="button" onClick={() => update("interests", [...values.interests, { interest: "", image: "" }])} className="cursor-pointer rounded-lg border border-violet-300/25 px-3 py-1.5 text-xs font-medium text-violet-100 hover:bg-violet-400/10">Add interest</button>
        </div>
        {values.interests.length === 0 && <p className="text-xs text-slate-400">No interests added.</p>}
        {values.interests.map((item, index) => (
          <div key={index} className="grid gap-3 rounded-xl border border-violet-200/10 bg-white/[.02] p-3 sm:grid-cols-[1fr_1.4fr_auto] sm:items-end">
            <label className={labelClassName}>Interest
              <input className={inputClassName} required value={item.interest} onChange={(event) => update("interests", values.interests.map((current, itemIndex) => itemIndex === index ? { ...current, interest: event.target.value } : current))} />
            </label>
            <label className={labelClassName}>Image URL
              <input className={inputClassName} type="url" required value={item.image} onChange={(event) => update("interests", values.interests.map((current, itemIndex) => itemIndex === index ? { ...current, image: event.target.value } : current))} />
            </label>
            <button type="button" aria-label={`Remove ${item.interest || "interest"}`} onClick={() => update("interests", values.interests.filter((_, itemIndex) => itemIndex !== index))} className="cursor-pointer rounded-lg border border-rose-300/20 px-3 py-2.5 text-xs text-rose-200 hover:bg-rose-500/10">Remove</button>
          </div>
        ))}
      </fieldset>

      {error && <p role="alert" className="rounded-xl border border-rose-400/25 bg-rose-400/10 px-3 py-2.5 text-sm text-rose-200">{error}</p>}

      <div className="flex justify-end border-t border-violet-200/10 pt-4">
        <button type="submit" disabled={saving} className="cursor-pointer rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60">
          {saving ? "Saving…" : "Save owner information"}
        </button>
      </div>
    </form>
  );
}
