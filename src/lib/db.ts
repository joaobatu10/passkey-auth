type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
};

type PasskeyCredential = {
  id: string;
  userId: string;
  credentialID: string;
  publicKey: Uint8Array<ArrayBuffer>;
  counter: number;
  transports?: string[];
  deviceType?: string;
  backedUp?: boolean;
};

type AuthChallenge = {
  id: string;
  userId: string;
  challenge: string;
  type: "registration" | "authentication";
  expiresAt: Date;
  used: boolean;
};

type EmailOtp = {
  id: string;
  userId: string;
  codeHash: string;
  expiresAt: Date;
  used: boolean;
};

export const db = {
  users: [
    {
      id: "1",
      name: "João",
      email: "joao@email.com",
      passwordHash: "123456",
    },
  ] as User[],
  passkeys: [] as PasskeyCredential[],
  challenges: [] as AuthChallenge[],
  otps: [] as EmailOtp[],
};