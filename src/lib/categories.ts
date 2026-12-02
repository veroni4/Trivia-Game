import type { CategorySlug } from "@/types/trivia";

export type Category = {
  slug: CategorySlug;
  name: string;
  description: string;
  id: number;
  color: string;
  icon: "hourglass" | "world" | "flask" | "music" | "bulb" | "palette";
};

export const CATEGORIES: Category[] = [
  // FR-01, FR-03: six category slugs map to Open Trivia Database category IDs.
  // FR-13: each category card includes a short description of its questions.
  { slug: "history", name: "History", description: "Dig into the past—no time machine needed.", id: 23, color: "#C47A2C", icon: "hourglass" },
  { slug: "geography", name: "Geography", description: "Get your bearings across countries, capitals, and maps.", id: 22, color: "#2E9E6A", icon: "world" },
  { slug: "science", name: "Science & Nature", description: "Explore the elements, wildlife, and wonders of the natural world.", id: 17, color: "#2F80C1", icon: "flask" },
  { slug: "music", name: "Music", description: "Tune in to questions about artists, songs, and sounds.", id: 12, color: "#B0458F", icon: "music" },
  { slug: "general", name: "General Knowledge", description: "A little bit of everything—keep your brain guessing.", id: 9, color: "#7C5CC4", icon: "bulb" },
  { slug: "art", name: "Art", description: "Brush up on artists, masterpieces, and creative movements.", id: 25, color: "#C34D63", icon: "palette" },
];

export function getCategory(slug: string): (typeof CATEGORIES)[number] | undefined {
  return CATEGORIES.find((category) => category.slug === slug);
}
