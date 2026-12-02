import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Enter a valid username." }, { status: 400 });
  }
  const username =
    body && typeof body === "object" && "username" in body ? body.username : undefined;
  if (typeof username !== "string" || !/^[A-Za-z0-9_]{3,20}$/.test(username)) {
    return NextResponse.json(
      { error: "Username must be 3 to 20 letters, numbers, or underscores." },
      { status: 400 },
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Account sign-in is unavailable until Supabase is configured." },
      { status: 503 },
    );
  }
  const { data, error } = await supabase
    .from("profiles")
    .select("id")
    .eq("username", username)
    .maybeSingle();
  if (error) {
    console.error("Username availability check failed:", error.message);
    return NextResponse.json({ error: "Could not check the username. Try again." }, { status: 500 });
  }
  if (data) {
    return NextResponse.json({ error: "That username is taken. Try another." }, { status: 409 });
  }
  return NextResponse.json({ valid: true });
}
