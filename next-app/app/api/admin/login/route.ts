import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/knex";
import {
  ADMIN_COOKIE_NAME,
  adminCookieOptions,
  createAdminToken,
} from "@/utility/adminsession";

function verifyScryptPassword(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(":");
  if (!salt || !keyHex) return false;

  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== storedBuf.length) return false;

  return crypto.timingSafeEqual(derived, storedBuf);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const username =
      typeof body?.username === "string" ? body.username.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password are required." },
        { status: 400 }
      );
    }

    const admin = await db("admin")
      .select("id", "username", "password")
      .whereRaw("LOWER(Username) = ?", [username])
      .first();

    if (!admin || !verifyScryptPassword(password, String(admin.password))) {
      return NextResponse.json(
        { error: "Invalid username or password." },
        { status: 401 }
      );
    }

    const token = createAdminToken(Number(admin.id), String(admin.username));
    const res = NextResponse.json({ ok: true }, { status: 200 });
    res.cookies.set(ADMIN_COOKIE_NAME, token, adminCookieOptions);
    return res;
  } catch (error) {
    console.error("Admin login error:", error);
    return NextResponse.json(
      { error: "Login failed. Please try again." },
      { status: 500 }
    );
  }
}
