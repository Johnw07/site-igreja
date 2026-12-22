import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { COOKIE_SESSAO } from "@/lib/auth";

export async function POST() {
  const jar = await cookies();
  jar.set(COOKIE_SESSAO, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return NextResponse.json({ ok: true });
}
