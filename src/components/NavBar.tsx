"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { playSound } from "@/lib/sounds";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SoundToggle } from "@/components/SoundToggle";
import { useState } from "react";

export function NavBar({ username }: { username?: string | null }) {
  const router = useRouter();
  const pathname = usePathname();
  const [logoutError, setLogoutError] = useState("");
  const isLeaderboard = pathname === "/leaderboard";

  async function logOut() {
    const supabase = createClient();
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("Sign out failed:", error.message);
        setLogoutError("We couldn't log out. Please try again.");
        return;
      }
    }
    router.push("/");
    router.refresh();
  }

  return (
    <header className="bg-bg-deep">
      <nav className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
        <Link href="/" className="font-semibold tracking-wide text-accent-label">
          Quiz Night
        </Link>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <Link
            href={isLeaderboard ? "/menu" : "/leaderboard"}
            className="text-secondary hover:text-text"
          >
            {isLeaderboard ? "Menu" : "Leaderboard"}
          </Link>
          <ThemeToggle />
          <SoundToggle />
          {username ? (
            <>
              <span className="hidden text-secondary sm:inline">{username}</span>
              <button
                type="button"
                onClick={logOut}
                className="text-secondary hover:text-text"
              >
                Log out
              </button>
            </>
          ) : (
            <Link href="/" onClick={() => playSound("click")} className="text-secondary hover:text-text">
              Log in
            </Link>
          )}
        </div>
      </nav>
      {logoutError && (
        <p role="alert" className="mx-auto max-w-6xl px-5 pb-3 text-sm text-wrong">
          {logoutError}
        </p>
      )}
    </header>
  );
}
