import overrides from "@/data/warsh-overrides.json";

export type WarshCategory =
  | "diff_hafs"
  | "naql"
  | "taqlil"
  | "madd"
  | "badal"
  | "silah";

export type WarshWordOverride = {
  category: WarshCategory;
  warshText?: string;
  warshHtml?: string;
};

const map = overrides as Record<string, WarshWordOverride>;

export function getWarshWordOverride(wordKey: string): WarshWordOverride | null {
  const o = map[wordKey];
  if (!o?.category) return null;
  return o;
}

export function warshCategoryClass(category: WarshCategory): string {
  switch (category) {
    case "diff_hafs":
      return "warsh-mark-diff";
    case "naql":
      return "warsh-mark-naql";
    case "taqlil":
      return "warsh-mark-taqlil";
    case "madd":
      return "warsh-mark-madd";
    case "badal":
      return "warsh-mark-badal";
    case "silah":
      return "warsh-mark-silah";
    default:
      return "";
  }
}
