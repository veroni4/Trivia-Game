import { notFound } from "next/navigation";
import { NavBar } from "@/components/NavBar";
import { GameClient } from "@/components/GameClient";
import { getCategory } from "@/lib/categories";
import { createClient } from "@/lib/supabase/server";

export default async function PlayPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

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
      <GameClient category={category} />
    </>
  );
}
