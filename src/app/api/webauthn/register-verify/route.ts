import { NextRequest, NextResponse } from "next/server";
import { verifyRegistrationResponse } from "@simplewebauthn/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const user = db.users[0];

    const challenge = db.challenges
      .filter(
        (c) =>
          c.userId === user.id &&
          c.type === "registration" &&
          !c.used &&
          c.expiresAt > new Date()
      )
      .at(-1);

    if (!challenge) {
      return NextResponse.json(
        { verified: false, error: "Challenge de registro não encontrado" },
        { status: 400 }
      );
    }

    console.log("BODY RECEBIDO:", JSON.stringify(body, null, 2));
    console.log("CHALLENGE ENCONTRADO:", challenge.challenge);

    const verification = await verifyRegistrationResponse({
      response: body,
      expectedChallenge: challenge.challenge,
      expectedOrigin: "http://localhost:3000",
      expectedRPID: "localhost",
      requireUserVerification: false,
    });

    console.log("VERIFICATION:", verification);

    const { verified, registrationInfo } = verification;

    if (!verified || !registrationInfo) {
      return NextResponse.json(
        { verified: false, error: "Registro inválido" },
        { status: 400 }
      );
    }

    const { credential } = registrationInfo;

    db.passkeys.push({
      id: crypto.randomUUID(),
      userId: user.id,
      credentialID: credential.id,
      publicKey: credential.publicKey,
      counter: credential.counter,
      deviceType: registrationInfo.credentialDeviceType,
      backedUp: registrationInfo.credentialBackedUp,
      transports: body.response?.transports ?? [],
    });

    challenge.used = true;

    console.log("PASSKEY SALVA COM SUCESSO");
    console.log("PASSKEYS AGORA:", db.passkeys);

    return NextResponse.json({ verified: true });
  } catch (error) {
    console.error("ERRO COMPLETO NO REGISTER-VERIFY:", error);

    if (error instanceof Error) {
      console.error("MENSAGEM:", error.message);
      console.error("STACK:", error.stack);
    }

    return NextResponse.json(
      {
        verified: false,
        error: error instanceof Error ? error.message : "Erro interno",
      },
      { status: 500 }
    );
  }
}