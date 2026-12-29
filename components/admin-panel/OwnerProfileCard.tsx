"use client";

import { useState } from "react";
import type { OwnerInfoPanelData } from "../../features/AdminPanel/types";
import OwnerInfoForm from "./OwnerInfoForm";
import Popup from "./Popup";
import Icon from "./Icon";
import SectionCard from "./SectionCard";

export default function OwnerProfileCard({ ownerInfo }: { ownerInfo: OwnerInfoPanelData | null }) {
  const [isEditing, setIsEditing] = useState(false);
  if (!ownerInfo) return null;

  const details: Array<[string, string | undefined]> = [
    ["Full name", ownerInfo.full_name],
    ["Description", ownerInfo.description],
    ["Position", ownerInfo.position],
    ["Location", ownerInfo.location],
    ["University", ownerInfo.university.name],
    ["CGPA", ownerInfo.university.cgpa],
    ["Started", new Date(ownerInfo.university.timeline.startDate).toLocaleDateString()],
    ["Timeline", ownerInfo.university.timeline.isCurrent ? "Current" : ownerInfo.university.timeline.endDate
      ? `Ended ${new Date(ownerInfo.university.timeline.endDate).toLocaleDateString()}`
      : undefined],
    ["Email", ownerInfo.email],
    ["Contact", ownerInfo.contact_no],
    ["GitHub", ownerInfo.github_link],
    ["LinkedIn", ownerInfo.linkedin_link],
    ["LeetCode", ownerInfo.leetcode_url],
  ];
  const availableDetails = details.filter((item): item is [string, string] => Boolean(item[1]));
  if (availableDetails.length === 0) return null;

  return (
    <>
      <SectionCard id="owner-profile" title="Owner Information" icon="user" action={
        <button type="button" onClick={() => setIsEditing(true)} className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-violet-300/25 px-3 py-2 text-xs font-medium text-violet-100 transition hover:bg-violet-400/10">
          <Icon name="edit" className="h-4 w-4" />Edit
        </button>
      }>
      <dl className="divide-y divide-violet-200/10 pl-0 sm:pl-10">
        {availableDetails.map(([label, value]) => <div key={label} className="grid grid-cols-[minmax(90px,.8fr)_minmax(0,1.5fr)] gap-3 py-2 text-xs sm:text-sm"><dt className="text-slate-400">{label}</dt><dd className="break-words font-medium text-slate-100">{value}</dd></div>)}
        <div className="grid grid-cols-[minmax(90px,.8fr)_minmax(0,1.5fr)] gap-3 py-2 text-xs sm:text-sm">
          <dt className="text-slate-400">Interests</dt>
          <dd className="flex flex-wrap gap-2">
            {ownerInfo.interests.length === 0 ? <span className="text-slate-400">None added</span> : ownerInfo.interests.map((item, index) => (
              <span key={`${item.interest}-${index}`} className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200/15 bg-white/[.025] px-2 py-1 text-slate-100">
                {item.image && <img src={item.image} alt="" className="h-4 w-4 object-contain" />}{item.interest}
              </span>
            ))}
          </dd>
        </div>
      </dl>
      </SectionCard>
      <Popup open={isEditing} title="Edit Owner Information" onClose={() => setIsEditing(false)}>
        <OwnerInfoForm ownerInfo={ownerInfo} onSaved={() => setIsEditing(false)} />
      </Popup>
    </>
  );
}
