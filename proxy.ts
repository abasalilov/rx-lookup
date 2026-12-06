import { NextResponse, type NextRequest } from "next/server";
import { getDrugById } from "@/data/drugs";

export const config = { matcher: "/drugs/:id" };

// With cacheComponents, the page streams its shell before notFound() can run,
// which locks the status at 200. Checking the id here, before rendering, lets
// unknown drugs get a real 404.
function drugIdFrom(pathname: string): string | null {
  try {
    return decodeURIComponent(pathname.split("/")[2] ?? "");
  } catch {
    return null; // malformed escape like "%E0"
  }
}

export function proxy(request: NextRequest) {
  const id = drugIdFrom(request.nextUrl.pathname);
  if (id === null || !getDrugById(id)) {
    // No route matches this path, so Next serves app/not-found.tsx with a 404.
    return NextResponse.rewrite(new URL("/_drug-not-found", request.url));
  }
}
