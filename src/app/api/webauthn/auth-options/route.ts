import { NextRequest, NextResponse } from "next/server";
import { generateAuthenticationOptions } from "@simplewebauthn/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const { email } = await req.json();

  const user = db.users.find((u) => u.email === email);

  if (!user) {
    return NextResponse.json(
      { error: "Usuário não encontrado" },
      { status: 404 }
    );
  }

  const userPasskeys = db.passkeys.filter((p) => p.userId === user.id);

  const options = await generateAuthenticationOptions({
  rpID: "localhost",
  userVerification: "preferred",
  allowCredentials: userPasskeys.map((passkey) => ({
    id: passkey.credentialID,
    type: "public-key",
    transports: passkey.transports as AuthenticatorTransport[] | undefined,
  })),
});

  db.challenges.push({
    id: crypto.randomUUID(),
    userId: user.id,
    challenge: options.challenge,
    type: "authentication",
    expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    used: false,
  });

  return NextResponse.json(options);
}