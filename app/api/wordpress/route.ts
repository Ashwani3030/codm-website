
import { NextRequest, NextResponse } from "next/server";

const WORDPRESS_GRAPHQL_URL =
  "https://codmsoftware.co.uk/cms/graphql/";

const MAX_BODY_SIZE = 100 * 1024; // 100 KB
const REQUEST_TIMEOUT = 15000; // 15 seconds

export async function POST(request: NextRequest) {
  try {
    // Only accept JSON requests
    const contentType = request.headers.get("content-type") || "";

    if (!contentType.toLowerCase().includes("application/json")) {
      return NextResponse.json(
        { errors: [{ message: "Content-Type must be application/json." }] },
        { status: 415 }
      );
    }

    // Reject oversized requests
    const contentLength = Number(request.headers.get("content-length") || 0);

    if (contentLength > MAX_BODY_SIZE) {
      return NextResponse.json(
        { errors: [{ message: "Request body is too large." }] },
        { status: 413 }
      );
    }

    const rawBody = await request.text();

    if (new TextEncoder().encode(rawBody).length > MAX_BODY_SIZE) {
      return NextResponse.json(
        { errors: [{ message: "Request body is too large." }] },
        { status: 413 }
      );
    }

    let body: unknown;

    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { errors: [{ message: "Invalid JSON request." }] },
        { status: 400 }
      );
    }

    // Validate the GraphQL request structure
    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      typeof (body as { query?: unknown }).query !== "string" ||
      !(body as { query: string }).query.trim()
    ) {
      return NextResponse.json(
        { errors: [{ message: "A valid GraphQL query is required." }] },
        { status: 400 }
      );
    }

    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      REQUEST_TIMEOUT
    );

    let response: Response;

    try {
      response = await fetch(WORDPRESS_GRAPHQL_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
        cache: "no-store",
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }

    const text = await response.text();

    let data: unknown;

    try {
      data = JSON.parse(text);
    } catch {
      return NextResponse.json(
        {
          errors: [
            { message: "WordPress returned an invalid response." },
          ],
        },
        { status: 502 }
      );
    }

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return NextResponse.json(
        { errors: [{ message: "WordPress request timed out." }] },
        { status: 504 }
      );
    }

    console.error("WordPress GraphQL Proxy Error:", error);

    return NextResponse.json(
      {
        errors: [
          { message: "Unable to connect to WordPress GraphQL." },
        ],
      },
      { status: 502 }
    );
  }
}
