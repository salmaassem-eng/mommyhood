export type GuideKey = "food" | "play" | "sleep" | "weaning" | "firstAid" | "teething";

export const GUIDES: { key: GuideKey; href: string; live: boolean; color: string }[] = [
  { key: "food", href: "/guides/food", live: true, color: "#7A9E7E" },
  { key: "play", href: "/guides/play", live: true, color: "#E88D67" },
  { key: "sleep", href: "/planners/sleep", live: true, color: "#8FA6D6" },
  { key: "weaning", href: "/guides/weaning", live: true, color: "#6FBFD1" },
  { key: "teething", href: "/guides/teething", live: true, color: "#F2C14E" },
];