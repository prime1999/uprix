import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

function createSupabaseServerClient(
  cookieStore: Awaited<ReturnType<typeof cookies>>,
) {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Cookie mutation may not be available in this context.
          }
        },
      },
    },
  );
}

export async function POST(request: Request) {
  const responseHeaders = {
    "Cache-Control": "private, no-store",
  };

  try {
    const cookieStore = await cookies();
    const supabase = createSupabaseServerClient(cookieStore);

    // 1. Authenticate.
    const { data: claimsData, error: claimsError } =
      await supabase.auth.getClaims();

    const user = claimsData?.claims;

    if (claimsError || !user?.sub) {
      return NextResponse.json(
        {
          success: false,
          error: "Unauthorized",
        },
        { status: 401, headers: responseHeaders },
      );
    }

    // 2. Validate the supplied streak.
    let body: { currentStreak?: unknown };

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid request body",
        },
        { status: 400, headers: responseHeaders },
      );
    }

    const currentStreak = body.currentStreak;

    if (
      typeof currentStreak !== "number" ||
      !Number.isSafeInteger(currentStreak) ||
      currentStreak < 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "A valid current streak is required.",
        },
        { status: 400, headers: responseHeaders },
      );
    }

    // 3. Persist eligible badges atomically.
    const { data, error } = await (supabase as any).rpc("award_streak_badges", {
      p_current_streak: currentStreak,
    });

    if (error) {
      console.error("Streak badge update error:", error);

      return NextResponse.json(
        {
          success: false,
          error: "Failed to update streak badges",
        },
        { status: 500, headers: responseHeaders },
      );
    }

    // 4. Return the updated badge information.
    return NextResponse.json(
      {
        success: true,
        streakBadges: data.streak_badges ?? [],
        newlyEarned: data.newly_earned ?? [],
      },
      {
        status: 200,
        headers: responseHeaders,
      },
    );
  } catch (error) {
    console.error("Unexpected streak badge API error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
      },
      {
        status: 500,
        headers: responseHeaders,
      },
    );
  }
}
