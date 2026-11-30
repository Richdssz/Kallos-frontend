
import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const modoTeste = process.env.NEXT_PUBLIC_USAR_LOGIN_MOCK === "true" ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const autenticado = request.cookies.get("kallos-auth")?.value === "true" &&
    (modoTeste || Boolean(request.cookies.get("kallos-token")?.value));

  const caminho = request.nextUrl.pathname;

  const rotasPublicas = [
    "/login",
    "/criar-conta",
    "/redefinir-senha",
  ];

  if (autenticado && rotasPublicas.includes(caminho)) {
    return NextResponse.redirect(new URL("/painel", request.url));
  }

  if (!autenticado && !rotasPublicas.includes(caminho)) {
    const loginUrl = new URL("/login", request.url);

    const rotaDesejada =
      request.nextUrl.pathname + request.nextUrl.search;

    loginUrl.searchParams.set("next", rotaDesejada);

    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
