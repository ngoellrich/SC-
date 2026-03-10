import { NextResponse } from "next/server";

export const runtime = "edge";

export async function GET() {
  try {
    const rssUrl =
      "https://news.google.com/rss/search?q=solar+energy&hl=en-US&gl=US&ceid=US:en";

    const res = await fetch(rssUrl, {
      headers: { "User-Agent": "SolarConnect/1.0" },
      next: { revalidate: 14400 }, // 4 hours
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "Failed to fetch RSS feed" },
        { status: 502 }
      );
    }

    const xml = await res.text();
    return new NextResponse(xml, {
      headers: {
        "Content-Type": "application/xml",
        "Cache-Control": "public, max-age=14400, stale-while-revalidate=3600",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch news" },
      { status: 500 }
    );
  }
}
