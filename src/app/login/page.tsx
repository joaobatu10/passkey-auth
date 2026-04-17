"use client";

import Link from "next/link";
import { useState } from "react";
import { startAuthentication } from "@simplewebauthn/browser";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleBiometricLogin() {
    try {
      setLoading(true);
      setMessage("");

      const optionsRes = await fetch("/api/webauthn/auth-options", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const options = await optionsRes.json();

      if (!optionsRes.ok) {
        setMessage(`❌ ${options.error || "Erro ao gerar opções da biometria"}`);
        return;
      }

      const authResponse = await startAuthentication({
        optionsJSON: options,
      });

      const verifyRes = await fetch("/api/webauthn/auth-verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          response: authResponse,
        }),
      });

      const verifyData = await verifyRes.json();

      if (verifyData.verified) {
        setMessage("✅ Login com biometria realizado com sucesso!");
        localStorage.setItem("token", verifyData.token);

        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 900);
      } else {
        setMessage(`❌ ${verifyData.error || "Falha na biometria"}`);
      }
    } catch (error) {
      console.error("Erro na biometria:", error);
      setMessage("❌ Erro ao autenticar com biometria");
    } finally {
      setLoading(false);
    }
  }

  async function handleSendCode() {
    try {
      setLoading(true);
      setMessage("");

      const res = await fetch("/api/otp/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (data.ok) {
        setMessage("📧 Código enviado para o e-mail com sucesso!");
      } else {
        setMessage(`❌ ${data.error || "Erro ao enviar código"}`);
      }
    } catch (error) {
      console.error("Erro ao enviar código:", error);
      setMessage("❌ Erro ao enviar código por e-mail");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyCode() {
    try {
      setLoading(true);
      setMessage("");

      const res = await fetch("/api/otp/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, code }),
      });

      const data = await res.json();

      if (data.verified) {
        setMessage("✅ Login por código realizado com sucesso!");
        localStorage.setItem("token", data.token);

        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 900);
      } else {
        setMessage(`❌ ${data.error || "Código inválido"}`);
      }
    } catch (error) {
      console.error("Erro ao validar código:", error);
      setMessage("❌ Erro ao validar código");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <div className="card">
        <div className="logo-badge">🔑</div>
        <h1 className="title">Login</h1>
        <p className="subtitle">
          Entre com biometria usando sua passkey ou receba um código por e-mail.
        </p>

        <div className="form-group">
          <input
            type="email"
            placeholder="Seu e-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <button
            className="primary"
            onClick={handleBiometricLogin}
            disabled={loading}
          >
            {loading ? "Carregando..." : "Entrar com Biometria"}
          </button>

          <div className="divider">ou</div>

          <button
            className="secondary"
            onClick={handleSendCode}
            disabled={loading}
          >
            {loading ? "Carregando..." : "Receber código por e-mail"}
          </button>

          <input
            type="text"
            placeholder="Digite o código recebido"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />

          <button
            className="success"
            onClick={handleVerifyCode}
            disabled={loading}
          >
            {loading ? "Carregando..." : "Validar código"}
          </button>
        </div>

        {message && <p className="message">{message}</p>}

        <div className="nav-actions">
          <Link href="/" className="outline nav-link">
            Voltar para início
          </Link>

          <Link href="/seguranca" className="outline nav-link">
            Ir para Segurança
          </Link>
        </div>
      </div>
    </main>
  );
}