import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/mail";

function generateOtpCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function hashCode(value: string) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export async function POST(req: NextRequest) {
  const { email } = await req.json();

  const user = db.users.find((u) => u.email === email);

  if (!user) {
    return NextResponse.json({ ok: true });
  }

  const code = generateOtpCode();

  db.otps.push({
    id: crypto.randomUUID(),
    userId: user.id,
    codeHash: hashCode(code),
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    used: false,
  });

  await sendEmail(
    user.email,
    "Seu código de acesso",
    `Seu código é: ${code}`
  );

  return NextResponse.json({ ok: true });
}