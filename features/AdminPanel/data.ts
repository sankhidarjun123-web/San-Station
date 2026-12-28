export const dashboardStats = [
  { label: "Owner profile", icon: "user", tone: "emerald" },
  { label: "Projects", icon: "layers", tone: "violet" },
  { label: "Skills", icon: "code", tone: "cyan" },
  { label: "Experiences", icon: "briefcase", tone: "pink" },
] as const;

export const ownerDetails = [
  ["Full name", "Arjun Sankhi"],
  ["Position", "Full Stack Developer"],
  ["Location", "Jaipur, Rajasthan, India"],
  ["University", "JECRC University"],
  ["CGPA", "8.9"],
  ["Email", "arjun@example.com"],
  ["Contact", "+91 98765 43210"],
] as const;

export const profileImages = [
  {
    src: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=480&q=80",
    alt: "Golden sunset over a mountain landscape",
  },
  {
    src: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=480&q=80",
    alt: "Stars and a glowing nebula in deep space",
  },
  {
    src: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=480&q=80",
    alt: "Developer workspace with a computer",
  },
] as const;

export const interests = ["Gaming", "Movies", "Reading", "Music", "Coding"] as const;

export const projects = [
  {
    name: "Chat-ing",
    category: "Realtime messaging",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=640&q=80",
    tone: "from-indigo-500/30 to-cyan-400/10",
  },
  {
    name: "Zofus",
    category: "Community platform",
    image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=640&q=80",
    tone: "from-fuchsia-500/30 to-violet-400/10",
  },
  {
    name: "MiniLedger",
    category: "Finance dashboard",
    image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=640&q=80",
    tone: "from-amber-400/30 to-orange-400/10",
  },
  {
    name: "Feedants Dash",
    category: "Analytics tool",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=640&q=80",
    tone: "from-blue-500/30 to-violet-500/10",
  },
] as const;

