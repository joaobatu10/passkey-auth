import { NextRequest, NextResponse } from "next/server";
import { verifyAuthenticationResponse } from "@simplewebauthn/server";
import jwt from "jsonwebtoken";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { email, response } = await req.json();

    const user = db.users.find((u) => u.email === email);

    if (!user) {
      return NextResponse.json(
        { verified: false, error: "Usuário não encontrado" },
        { status: 404 }
      );
    }

    const challenge = db.challenges
      .filter(
        (c) =>
          c.userId === user.id &&
          c.type === "authentication" &&
          !c.used &&
          c.expiresAt > new Date()
      )
      .at(-1);

    if (!challenge) {
      return NextResponse.json(
        { verified: false, error: "Challenge não encontrado" },
        { status: 400 }
      );
    }

    const passkey = db.passkeys.find(
      (p) => p.userId === user.id && p.credentialID === response.id
    );

    if (!passkey) {
      return NextResponse.json(
        { verified: false, error: "Credencial não encontrada" },
        { status: 400 }
      );
    }

    console.log("EMAIL RECEBIDO:", email);
    console.log("RESPONSE.ID:", response.id);
    console.log("USER:", user);
    console.log("CHALLENGE:", challenge);
    console.log("PASSKEY ENCONTRADA:", passkey);

    const verification = await verifyAuthenticationResponse({
      response,
      expectedChallenge: challenge.challenge,
      expectedOrigin: "http://localhost:3000",
      expectedRPID: "localhost",
      requireUserVerification: false,
      credential: {
        id: passkey.credentialID,
        publicKey: new Uint8Array(passkey.publicKey.buffer.slice(0)),
        counter: passkey.counter,
        transports: passkey.transports as AuthenticatorTransport[] | undefined,
      },
    });

    console.log("RESULTADO VERIFICATION:", verification);

    const { verified, authenticationInfo } = verification;

    if (!verified || !authenticationInfo) {
      return NextResponse.json(
        { verified: false, error: "Autenticação inválida" },
        { status: 400 }
      );
    }

    passkey.counter = authenticationInfo.newCounter;
    challenge.used = true;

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
  } catch (error) {
    console.error("ERRO NO AUTH-VERIFY:", error);

    return NextResponse.json(
      {
        verified: false,
        error: error instanceof Error ? error.message : "Erro interno",
      },
      { status: 500 }
    );
  }
}