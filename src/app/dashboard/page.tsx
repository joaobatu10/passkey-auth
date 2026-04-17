"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function DashboardPage() {
  const [token, setToken] = useState("");

  useEffect(() => {
    const savedToken = localStorage.getItem("token") || "";
    setToken(savedToken);
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    window.location.href = "/login";
  }

  return (
    <main className="page">
      <div className="card card-wide">
        <div className="logo-badge">✅</div>
        <h1 className="title">Acesso Liberado</h1>
        <p className="dashboard-text">
          Você está autenticado no sistema. Este é o ambiente protegido após o
          login com passkey ou código de verificação.
        </p>

        <div className="token-box">
          <strong>Token JWT:</strong>
          <br />
          {token || "Nenhum token encontrado"}
        </div>

        <div className="nav-actions">
          <Link href="/" className="outline nav-link">
            Ir para início
          </Link>

          <Link href="/seguranca" className="outline nav-link">
            Gerenciar segurança
          </Link>

          <button className="success" onClick={handleLogout}>
            Sair
          </button>
        </div>
      </div>
    </main>
  );
}