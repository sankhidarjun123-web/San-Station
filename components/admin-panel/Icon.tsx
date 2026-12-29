import type { ReactNode, SVGProps } from "react";

export type IconName = "user" | "layers" | "code" | "briefcase" | "image" | "gamepad" | "file" | "arrow" | "plus" | "edit" | "external" | "moon" | "bell" | "laptop" | "calendar" | "close" | "trash" | "music";

type IconProps = SVGProps<SVGSVGElement> & { name: IconName };

export default function Icon({ name, ...props }: IconProps) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

  const shapes: Record<IconName, ReactNode> = {
    user: <><circle cx="12" cy="8" r="3.4" /><path d="M5 20c.7-3.2 3.1-4.8 7-4.8s6.3 1.6 7 4.8" /></>,
    layers: <><path d="m12 3 9 4.8-9 4.8-9-4.8L12 3Z" /><path d="m3 12 9 4.8 9-4.8M3 16.2l9 4.8 9-4.8" /></>,
    code: <><path d="m8.5 7-5 5 5 5M15.5 7l5 5-5 5M14 4l-4 16" /></>,
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" /></>,
    image: <><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></>,
    gamepad: <><path d="M7 8h10a5 5 0 0 1 4.8 6.4l-.6 2.1a2 2 0 0 1-3.3 1l-2.3-2H8.4l-2.3 2a2 2 0 0 1-3.3-1l-.6-2.1A5 5 0 0 1 7 8Z" /><path d="M8 11v4m-2-2h4m6-1h.01M18 14h.01" /></>,
    file: <><path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M14 3v5h5M9 13h6m-6 4h6" /></>,
    arrow: <><path d="M5 12h14m-6-6 6 6-6 6" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    edit: <><path d="m15 5 4 4M4 20l4-.8L19 8a2.8 2.8 0 0 0-4-4L4 15l-1 5Z" /></>,
    external: <><path d="M14 4h6v6m0-6-9 9" /><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" /></>,
    moon: <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z" />,
    bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /><path d="M20 3v3m-1.5-1.5h3" /></>,
    laptop: <><rect x="5" y="4" width="14" height="12" rx="1.5" /><path d="M2 20h20l-2-4H4l-2 4Z" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    trash: <><path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" /></>,
    music: <><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></>,
  };

  return <svg viewBox="0 0 24 24" aria-hidden="true" {...common} {...props}>{shapes[name]}</svg>;
}
