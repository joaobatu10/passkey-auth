import Link from "next/link";

export default function HomePage() {
  return (
    <main className="page">
      <div className="card card-wide">
        <div className="logo-badge">🔐</div>
        <h1 className="title">Sistema de Autenticação</h1>
        <p className="subtitle">
          Acesse o fluxo de login, cadastre sua passkey e teste a autenticação
          moderna com biometria e código por e-mail.
        </p>

        <div className="grid-2">
          <Link href="/login" className="primary nav-link">
            Ir para Login
          </Link>

          <Link href="/seguranca" className="outline nav-link">
            Ir para Segurança
          </Link>
        </div>
      </div>
    </main>
  );
}