import { AuthPanel } from "@/components/AuthPanel";
import { Button } from "@/components/Button";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = await createClient();
  let username: string | null = null;
  if (supabase) {
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError) console.error("Could not read the current session:", userError.message);
    if (userData.user) {
      const { data, error } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", userData.user.id)
        .maybeSingle();
      if (error) console.error("Could not read the user profile:", error.message);
      username = data?.username ?? null;
    }
  }

  return (
    <main className="relative flex min-h-screen items-center overflow-hidden bg-bg px-5 py-12">
      <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-surface" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -right-20 h-72 w-72 rounded-full bg-accent opacity-10" />
      <div className="page-enter relative mx-auto grid w-full max-w-6xl items-center gap-12 py-8 md:grid-cols-2 md:gap-16">
        <section>
          <p className="mb-5 text-lg font-semibold tracking-widest text-accent-label">Quiz Night</p>
          <h1 className="max-w-lg text-5xl font-semibold leading-tight sm:text-6xl">
            Test your knowledge!
          </h1>
          <p className="mt-5 max-w-md text-lg text-secondary">
            Pick a category, take on ten questions, and see how you rank.
          </p>
          <Button href="/menu" className="mt-8 w-full max-w-sm">
            Start playing
          </Button>
          <p className="mt-4 text-sm text-muted">Play as a guest or sign in to save your score.</p>
        </section>
        <div>
          {username ? (
            <section className="rounded-2xl border border-border bg-surface p-8">
              <p className="text-secondary">Welcome back,</p>
              <h2 className="mt-1 text-2xl font-semibold">{username}</h2>
              <Button href="/menu" className="mt-6 w-full">Go to menu</Button>
            </section>
          ) : (
            <AuthPanel />
          )}
        </div>
      </div>
    </main>
  );
}
