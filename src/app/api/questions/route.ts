import { NextRequest, NextResponse } from "next/server";
import { getCategory } from "@/lib/categories";
import { fetchQuestions, NotEnoughQuestionsError } from "@/lib/opentdb";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("category") ?? "";
  const category = getCategory(slug);
  if (!category) {
    return NextResponse.json({ error: "Choose a valid trivia category." }, { status: 400 });
  }

  try {
    const result = await fetchQuestions(category.slug, request.cookies.get("opentdb_token")?.value);
    const response = NextResponse.json({ questions: result.questions });
    response.cookies.set("opentdb_token", result.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 6 * 60 * 60,
      path: "/",
    });
    return response;
  } catch (error) {
    if (error instanceof NotEnoughQuestionsError) {
      return NextResponse.json({ error: "not-enough" }, { status: 422 });
    }
    console.error("Question request failed:", error);
    return NextResponse.json({ error: "load" }, { status: 502 });
  }
}
