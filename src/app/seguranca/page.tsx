"use client";

import Link from "next/link";
import { useState } from "react";
import { startRegistration } from "@simplewebauthn/browser";

export default function SegurancaPage() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegisterPasskey() {
    try {
      setLoading(true);
      setMessage("");

      const optionsRes = await fetch("/api/webauthn/register-options", {
        method: "POST",
      });

      const options = await optionsRes.json();

      const registrationResponse = await startRegistration({
        optionsJSON: options,
      });

      const verifyRes = await fetch("/api/webauthn/register-verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(registrationResponse),
      });

      const verifyData = await verifyRes.json();

      if (verifyData.verified) {
        setMessage("✅ Passkey cadastrada com sucesso!");
      } else {
        setMessage(`❌ ${verifyData.error || "Falha ao cadastrar passkey"}`);
      }
    } catch (error) {
      console.error("ERRO NO REGISTRO:", error);
      setMessage("❌ Erro ao registrar biometria");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <div className="card">
        <div className="logo-badge">🛡️</div>
        <h1 className="title">Segurança da Conta</h1>
        <p className="subtitle">
          Cadastre sua biometria para entrar usando passkey com mais segurança e
          praticidade.
        </p>

        <button
          className="primary"
          onClick={handleRegisterPasskey}
          disabled={loading}
        >
          {loading ? "Cadastrando..." : "Cadastrar biometria / passkey"}
        </button>

        {message && <p className="message">{message}</p>}

        <div className="nav-actions">
          <Link href="/" className="outline nav-link">
            Voltar para início
          </Link>

          <Link href="/login" className="outline nav-link">
            Ir para Login
          </Link>
        </div>
      </div>
    </main>
  );
}