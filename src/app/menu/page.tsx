import { CategoryCard } from "@/components/CategoryCard";
import { NavBar } from "@/components/NavBar";
import { CATEGORIES } from "@/lib/categories";
import { createClient } from "@/lib/supabase/server";

export default async function MenuPage() {
  const supabase = await createClient();
  let username: string | null = null;
  if (supabase) {
    const { data: userData, error } = await supabase.auth.getUser();
    if (error) console.error("Could not read the current session:", error.message);
    if (userData.user) {
      const { data, error: profileError } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", userData.user.id)
        .maybeSingle();
      if (profileError) console.error("Could not read the user profile:", profileError.message);
      username = data?.username ?? null;
    }
  }

  return (
    <>
      <NavBar username={username} />
      <main className="page-enter mx-auto min-h-[calc(100vh-4rem)] max-w-4xl px-5 py-12">
        <h1 className="mb-7 text-xl font-medium">Choose a category</h1>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {CATEGORIES.map((category) => (
            <CategoryCard
              key={category.slug}
              category={category}
              wide={category.slug === "general"}
            />
          ))}
        </div>
      </main>
    </>
  );
}
