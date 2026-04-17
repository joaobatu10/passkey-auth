import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { db } from "@/lib/db";

function hashCode(value: string) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export async function POST(req: NextRequest) {
  const { email, code } = await req.json();

  const user = db.users.find((u) => u.email === email);

  if (!user) {
    return NextResponse.json(
      { verified: false, error: "Usuário não encontrado" },
      { status: 404 }
    );
  }

  const otp = db.otps
    .filter((o) => o.userId === user.id && !o.used && o.expiresAt > new Date())
    .at(-1);

  if (!otp) {
    return NextResponse.json(
      { verified: false, error: "Código expirado ou inexistente" },
      { status: 400 }
    );
  }

  if (otp.codeHash !== hashCode(code)) {
    return NextResponse.json(
      { verified: false, error: "Código inválido" },
      { status: 400 }
    );
  }

  otp.used = true;

  const token = jwt.sign(
    {
      sub: user.id,
      email: user.email,
    },
    "segredo_teste",
    {
      expiresIn: "1d",
    }
  );

  return NextResponse.json({
    verified: true,
    token,
  });
}