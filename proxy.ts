import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Kunci dashboard penjual dengan nama pengguna + kata sandi (HTTP Basic Auth).
// Atur di Vercel → Settings → Environment Variables: DASHBOARD_USER & DASHBOARD_PASSWORD.
export function proxy(request: NextRequest) {
  const user = process.env.DASHBOARD_USER || "admin";
  const pass = process.env.DASHBOARD_PASSWORD;

  if (!pass) {
    if (process.env.NODE_ENV !== "production") return NextResponse.next();
    return new NextResponse("Dashboard terkunci: DASHBOARD_PASSWORD belum diatur di Vercel.", { status: 503 });
  }

  const header = request.headers.get("authorization") ?? "";
  if (header.startsWith("Basic ")) {
    try {
      const [u, ...rest] = atob(header.slice(6)).split(":");
      if (u === user && rest.join(":") === pass) return NextResponse.next();
    } catch {}
  }

  return new NextResponse("Masuk dulu untuk membuka dashboard likebook.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Dashboard likebook", charset="UTF-8"' },
  });
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*", "/admin"],
};
