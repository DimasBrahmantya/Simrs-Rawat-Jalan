import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const auth = req.cookies.get("auth");
  const { pathname } = req.nextUrl;

  // Halaman yang bisa diakses tanpa login
  if (
    pathname === "/" ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/polis") || // Diperlukan untuk pendaftaran pasien
    pathname.startsWith("/api/doctors") ||
    pathname.startsWith("/api/doctor-schedules")
  ) {
    return NextResponse.next();
  }

  // Lindungi rute Admin/Admisi
  if (
    pathname.startsWith("/admisi") ||
    pathname.startsWith("/monitoring") ||
    pathname.startsWith("/dashboard")
  ) {
    if (!auth) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  return NextResponse.next();
}
