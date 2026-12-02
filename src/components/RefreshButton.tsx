"use client";

import { useRouter } from "next/navigation";

export function RefreshButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => router.refresh()}
      className="mt-3 text-sm text-accent-label underline"
    >
      Try again
    </button>
  );
}
