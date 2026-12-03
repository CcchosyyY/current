import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";
import { isMissingPage } from "@/lib/not-found-check";

// Routes that require authentication — unauthenticated users
// are redirected to the home page.
const PROTECTED_ROUTES = ["/saved"];

export async function proxy(request: NextRequest) {
  // 앱 안에서 이동(fetch)할 때는 상태 코드가 중요하지 않으니, 주소로 바로 들어온 요청만 확인한다
  const isFetch = request.headers.get("sec-fetch-dest") === "empty";
  const [{ response, user }, missing] = await Promise.all([
    updateSession(request),
    isFetch ? false : isMissingPage(request.nextUrl.pathname),
  ]);

  // Redirect unauthenticated users away from protected pages
  const { pathname } = request.nextUrl;
  if (!user && PROTECTED_ROUTES.some((route) => pathname.startsWith(route))) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/";
    return NextResponse.redirect(redirectUrl);
  }

  // 같은 화면(404 페이지)을 그리되 상태 코드만 404로
  if (missing) {
    const notFound = NextResponse.rewrite(request.nextUrl, { status: 404, request });
    response.cookies.getAll().forEach((cookie) => notFound.cookies.set(cookie));
    return notFound;
  }

  return response;
}

export const config = {
  matcher: [
    // Run on all routes except static files and Next.js internals
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
