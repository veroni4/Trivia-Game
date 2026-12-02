import { NextRequest, NextResponse } from "next/server";
import { getCategory } from "@/lib/categories";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  // FR-16: derive the score owner from the authenticated server session.
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || !("category" in body) || !("score" in body)) {
    return NextResponse.json({ error: "A category and score are required." }, { status: 400 });
  }
  const values = body as Record<string, unknown>;
  const category =
    typeof values.category === "string" ? getCategory(values.category) : undefined;
  const score = values.score;
  if (!category || typeof score !== "number" || !Number.isInteger(score) || score < 0 || score > 10) {
    return NextResponse.json({ error: "The category or score is invalid." }, { status: 400 });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Score saving is not configured." }, { status: 503 });
  }
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return NextResponse.json({ error: "Sign in to save your score." }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("scores")
    .insert({
      user_id: userData.user.id,
      category: category.slug,
      score,
      total: 10,
    })
    .select("id, category, score, total, played_at")
    .single();

  if (error) {
    console.error("Score save failed:", error.message);
    return NextResponse.json({ error: "We couldn't save your score." }, { status: 500 });
  }
  return NextResponse.json({ score: data }, { status: 201 });
}
