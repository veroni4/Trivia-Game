import { redirect } from "next/navigation";
import { NavBar } from "@/components/NavBar";
import { SummaryClient } from "@/components/SummaryClient";
import { getCategory } from "@/lib/categories";
import { createClient } from "@/lib/supabase/server";

export default async function SummaryPage({
  searchParams,
}: {
  searchParams: Promise<{ score?: string; category?: string }>;
}) {
  const params = await searchParams;
  const score = Number(params.score);
  const category = params.category ? getCategory(params.category) : undefined;
  if (!Number.isInteger(score) || score < 0 || score > 10 || !category) {
    redirect("/menu");
  }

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

  return (
    <>
      <NavBar username={username} />
      <SummaryClient score={score} category={category.slug} isLoggedIn={username !== null} />
    </>
  );
}
