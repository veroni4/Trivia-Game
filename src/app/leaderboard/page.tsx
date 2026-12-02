import Link from "next/link";
import { Suspense } from "react";
import { NavBar } from "@/components/NavBar";
import { LeaderboardTable, type LeaderboardEntry } from "@/components/LeaderboardTable";
import { RefreshButton } from "@/components/RefreshButton";
import { CATEGORIES, getCategory } from "@/lib/categories";
import { createClient } from "@/lib/supabase/server";
import type { CategorySlug } from "@/types/trivia";

function SkeletonRows() {
  return (
    <div aria-label="Loading leaderboard" className="space-y-2">
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="h-14 animate-pulse rounded-lg border border-border bg-surface" />
      ))}
    </div>
  );
}

async function LeaderboardResults({ category }: { category: CategorySlug | null }) {
  const supabase = await createClient();
  if (!supabase) {
    return (
      <p role="alert" className="rounded-xl border border-border bg-surface p-6 text-secondary">
        Leaderboard is unavailable until Supabase is configured.
      </p>
    );
  }

  let query = supabase
    .from("scores")
    .select("category, score, played_at, profiles!inner(username)")
    .order("score", { ascending: false })
    .order("played_at", { ascending: true })
    .limit(10);
  if (category) query = query.eq("category", category);
  const { data, error } = await query;
  if (error) {
    console.error("Leaderboard load failed:", error.message);
    return (
      <div className="rounded-xl border border-border bg-surface p-6 text-center">
        <p role="alert" className="text-secondary">We couldn't load the leaderboard.</p>
        <RefreshButton />
      </div>
    );
  }

  const entries: LeaderboardEntry[] = data.map((entry) => ({
    username: entry.profiles.username,
    category: entry.category,
    score: entry.score,
    played_at: entry.played_at,
  }));
  return <LeaderboardTable entries={entries} />;
}

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const selected = params.category ? getCategory(params.category)?.slug ?? null : null;
  const supabase = await createClient();
  let username: string | null = null;
  if (supabase) {
    const { data, error } = await supabase.auth.getUser();
    if (error) console.error("Could not read the current session:", error.message);
    if (data.user) {
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", data.user.id)
        .maybeSingle();
      if (profileError) console.error("Could not read the user profile:", profileError.message);
      username = profile?.username ?? null;
    }
  }

  const filters = [{ slug: null, name: "All" }, ...CATEGORIES.map((item) => ({
    slug: item.slug,
    name: item.name,
  }))];

  return (
    <>
      <NavBar username={username} />
      <main className="page-enter mx-auto min-h-[calc(100vh-4rem)] max-w-5xl px-5 py-10">
        <h1 className="mb-6 text-3xl font-semibold">Leaderboard</h1>
        <nav aria-label="Filter leaderboard by category" className="mb-6 flex flex-wrap gap-2">
          {filters.map((filter) => {
            const active = selected === filter.slug;
            const href = filter.slug ? `/leaderboard?category=${filter.slug}` : "/leaderboard";
            return (
              <Link
                key={filter.slug ?? "all"}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-sm transition ${
                  active ? "bg-accent text-accent-text" : "border border-border text-secondary hover:text-text"
                }`}
              >
                {filter.name}
              </Link>
            );
          })}
        </nav>
        <Suspense fallback={<SkeletonRows />}>
          <LeaderboardResults category={selected} />
        </Suspense>
      </main>
    </>
  );
}
