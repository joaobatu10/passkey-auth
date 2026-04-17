import { NextResponse } from "next/server";
import { generateRegistrationOptions } from "@simplewebauthn/server";
import { db } from "@/lib/db";
import { stringToUint8Array } from "@/lib/webauthn-utils";

export async function POST() {
  const user = db.users[0];

  const userPasskeys = db.passkeys.filter((p) => p.userId === user.id);

  const options = await generateRegistrationOptions({
    rpName: "Meu Sistema",
    rpID: "localhost",
    userID: stringToUint8Array(user.id),
    userName: user.email,
    userDisplayName: user.name,
    attestationType: "none",
    authenticatorSelection: {
      residentKey: "preferred",
      userVerification: "preferred",
      authenticatorAttachment: "platform",
    },
    excludeCredentials: userPasskeys.map((passkey) => ({
      id: passkey.credentialID,
      type: "public-key",
      transports: passkey.transports as AuthenticatorTransport[] | undefined,
    })),
  });

  db.challenges.push({
    id: crypto.randomUUID(),
    userId: user.id,
    challenge: options.challenge,
    type: "registration",
    expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    used: false,
  });

  console.log("OPTIONS DE REGISTRO:", options);
  console.log("CHALLENGES:", db.challenges);

  return NextResponse.json(options);
}