import { NextResponse } from "next/server";

const WP_ENDPOINT =
  "https://codmsoftware.co.uk/cms/wp-json/codm/v1/guide-request";

export async function POST(req: Request) {
  const body = await req.json();

  const res = await fetch(WP_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  const data = await res.json().catch(() => ({}));
  return NextResponse.json(data, { status: res.status });
}
