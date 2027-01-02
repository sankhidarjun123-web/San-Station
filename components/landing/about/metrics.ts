import type { PortfolioExperience, PortfolioOwner, PortfolioProject, PortfolioSkill } from "@/features/portfolioTypes";

/**
 * Every figure in the About dashboard is derived here from stored portfolio
 * records. Nothing is estimated: a value that isn't in the data isn't shown.
 */

type GroupId = "languages" | "frontend" | "backend" | "platform" | "other";

const groupLabels: Record<GroupId, string> = {
  languages: "Languages",
  frontend: "Frontend & mobile",
  backend: "Backend & data",
  platform: "Cloud & tooling",
  other: "Other",
};

/** Display name, group, and the spellings used across skills, projects and roles. */
const catalog: Array<[label: string, group: GroupId, keys: string[]]> = [
  ["JavaScript", "languages", ["javascript", "js"]],
  ["TypeScript", "languages", ["typescript", "ts"]],
  ["Python", "languages", ["python"]],
  ["Java", "languages", ["java"]],
  ["C", "languages", ["c"]],
  ["C++", "languages", ["c++", "cpp"]],
  ["C#", "languages", ["c#"]],
  ["Go", "languages", ["go", "golang"]],
  ["Rust", "languages", ["rust"]],
  ["React", "frontend", ["react", "reactjs"]],
  ["React Native", "frontend", ["reactnative"]],
  ["Next.js", "frontend", ["next", "nextjs"]],
  ["Tailwind CSS", "frontend", ["tailwind", "tailwindcss"]],
  ["HTML", "frontend", ["html", "html5"]],
  ["CSS", "frontend", ["css", "css3"]],
  ["Node.js", "backend", ["node", "nodejs"]],
  ["Express", "backend", ["express", "expressjs"]],
  ["Spring Boot", "backend", ["spring", "springboot", "springboots"]],
  ["Django", "backend", ["django"]],
  ["FastAPI", "backend", ["fastapi"]],
  ["MongoDB", "backend", ["mongo", "mongodb"]],
  ["PostgreSQL", "backend", ["postgres", "postgresql", "postgressql"]],
  ["MySQL", "backend", ["mysql"]],
  ["SQLite", "backend", ["sqlite"]],
  ["SQL", "backend", ["sql"]],
  ["Redis", "backend", ["redis"]],
  ["Supabase", "backend", ["supabase"]],
  ["Firebase", "backend", ["firebase"]],
  ["Docker", "platform", ["docker"]],
  ["Kubernetes", "platform", ["kubernetes", "k8s"]],
  ["AWS", "platform", ["aws"]],
  ["Jenkins", "platform", ["jenkins"]],
  ["Linux", "platform", ["linux"]],
  ["Git", "platform", ["git"]],
  ["GitHub", "platform", ["github"]],
  ["GitLab", "platform", ["gitlab"]],
];

const lookup = new Map(catalog.flatMap(([label, group, keys]) => keys.map((key) => [key, { label, group }] as const)));

function identify(name: string) {
  const key = name.toLowerCase().replace(/[^a-z0-9+#]/g, "");
  return lookup.get(key) ?? { label: name.trim(), group: "other" as const };
}

const MONTH = (365.25 / 12) * 24 * 60 * 60 * 1000;
const time = (value: string) => new Date(value).getTime();
const monthStart = (value: number) => {
  const date = new Date(value);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1);
};

export interface SkillGroup {
  id: GroupId;
  label: string;
  skills: PortfolioSkill[];
}

export interface GrowthPoint {
  at: number;
  total: number;
  added: string[];
  sources: string[];
}

export interface TimelineLane {
  id: string;
  name: string;
  kind: "Project" | "Role";
  timeline: PortfolioProject["timeline"];
  start: number;
  end: number;
}

export function deriveMetrics({ owner, projects, skills, experiences, now }: {
  owner: PortfolioOwner | null;
  projects: PortfolioProject[];
  skills: PortfolioSkill[];
  experiences: PortfolioExperience[];
  now: string;
}) {
  const today = time(now);

  const groups = (Object.keys(groupLabels) as GroupId[])
    .map((id): SkillGroup => ({ id, label: groupLabels[id], skills: skills.filter((skill) => identify(skill.name).group === id) }))
    .filter((group) => group.skills.length > 0);

  const endOf = (timeline: PortfolioProject["timeline"]) =>
    timeline.isCurrent ? today : timeline.endDate ? time(timeline.endDate) : time(timeline.startDate);

  const work = [
    ...projects.map((project) => ({ id: project._id, name: project.name, kind: "Project" as const, timeline: project.timeline, stack: project.tech_stack })),
    ...experiences.map((role) => ({ id: role._id, name: role.company_name, kind: "Role" as const, timeline: role.timeline, stack: role.technology_learned })),
  ]
    .map((item) => ({ ...item, start: time(item.timeline.startDate), end: endOf(item.timeline) }))
    .filter((item) => item.start <= today)
    .sort((a, b) => a.start - b.start);

  // Running total of distinct technologies, one point per month that started something.
  const seen = new Set<string>();
  const growth: GrowthPoint[] = [];
  for (const item of work) {
    const at = monthStart(item.start);
    let point = growth.at(-1);
    if (!point || point.at !== at) {
      point = { at, total: seen.size, added: [], sources: [] };
      growth.push(point);
    }
    point.sources.push(item.name);
    for (const { tech } of item.stack) {
      const { label } = identify(tech);
      if (seen.has(label)) continue;
      seen.add(label);
      point.added.push(label);
    }
    point.total = seen.size;
  }

  const usage = new Map<string, number>();
  for (const project of projects) {
    for (const label of new Set(project.tech_stack.map(({ tech }) => identify(tech).label))) {
      usage.set(label, (usage.get(label) ?? 0) + 1);
    }
  }

  // Overlapping roles count once.
  let tenure = 0;
  let covered = 0;
  for (const role of work.filter((item) => item.kind === "Role")) {
    tenure += Math.max(0, role.end - Math.max(role.start, covered));
    covered = Math.max(covered, role.end);
  }

  const cgpa = Number.parseFloat(owner?.university.cgpa ?? "");

  return {
    today,
    groups,
    skillCount: skills.length,
    projectCount: projects.length,
    completedProjects: projects.filter(({ timeline }) => !timeline.isCurrent && timeline.endDate && time(timeline.endDate) <= today).length,
    liveProjects: projects.filter((project) => project.live_url).length,
    openRepositories: projects.filter((project) => project.github_url).length,
    projectSizes: projects.map((project) => ({ id: project._id, name: project.name, size: project.tech_stack.length })),
    growth,
    lanes: work.map(({ id, name, kind, timeline, start, end }): TimelineLane => ({ id, name, kind, timeline, start, end })),
    usage: [...usage].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)).slice(0, 6),
    tenureMonths: Math.floor(tenure / MONTH),
    firstRole: work.find((item) => item.kind === "Role") ?? null,
    currentRoles: experiences.filter((role) => role.timeline.isCurrent),
    cgpa: Number.isFinite(cgpa) && cgpa > 0 && cgpa <= 10 ? cgpa : null,
  };
}

export type AboutMetrics = ReturnType<typeof deriveMetrics>;
