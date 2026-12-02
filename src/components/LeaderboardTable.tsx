import { CATEGORIES } from "@/lib/categories";
import type { CategorySlug } from "@/types/trivia";

export type LeaderboardEntry = {
  username: string;
  category: CategorySlug;
  score: number;
  played_at: string;
};

const rankColors = [
  "bg-accent text-accent-text",
  "bg-rank-silver text-accent-text",
  "bg-rank-bronze text-accent-text",
];

export function LeaderboardTable({ entries }: { entries: LeaderboardEntry[] }) {
  if (entries.length === 0) {
    return <p className="rounded-xl border border-border bg-surface p-8 text-center text-secondary">No scores yet. Be the first.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-surface">
      <table className="w-full min-w-[600px] text-left text-sm">
        <thead className="border-b border-border text-secondary">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium">Rank</th>
            <th scope="col" className="px-4 py-3 font-medium">Player</th>
            <th scope="col" className="px-4 py-3 font-medium">Category</th>
            <th scope="col" className="px-4 py-3 font-medium">Score</th>
            <th scope="col" className="px-4 py-3 font-medium">Date</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry, index) => {
            const categoryName = CATEGORIES.find((item) => item.slug === entry.category)?.name ?? entry.category;
            const date = new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
              new Date(entry.played_at),
            );
            return (
              <tr key={`${entry.username}-${entry.played_at}-${index}`} className="border-b border-border last:border-0">
                <td className="px-4 py-3">
                  <span className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                    rankColors[index] ?? "bg-bg-deep text-secondary"
                  }`}>{index + 1}</span>
                </td>
                <td className="px-4 py-3 font-medium">{entry.username}</td>
                <td className="px-4 py-3 text-secondary">{categoryName}</td>
                <td className="px-4 py-3 font-semibold">{entry.score} / 10</td>
                <td className="px-4 py-3 text-secondary">{date}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
