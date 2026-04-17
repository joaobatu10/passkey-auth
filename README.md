# 🔐 Sistema de Autenticação com Passkey (WebAuthn) e OTP

Este projeto implementa um sistema moderno de autenticação utilizando:

- WebAuthn (Passkeys / Biometria)
- OTP (código por e-mail)
- JWT para sessão

---

## 🚀 Tecnologias

- Next.js
- TypeScript
- WebAuthn (@simplewebauthn)
- JWT

---

## 🔐 Funcionalidades

### ✔ Registro de Passkey
Usuário pode cadastrar biometria (TouchID, Windows Hello, etc).

### ✔ Login com Biometria
Autenticação sem senha usando WebAuthn.

### ✔ Fallback com OTP
Envio de código por e-mail (simulado no terminal).

### ✔ Dashboard protegido
Acesso após autenticação.

---

## 🧪 Como rodar o projeto

```bash
npm install
npm run dev