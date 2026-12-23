import { useState } from "react";
import { tokenStore } from "./api";
import { AuthForm } from "./components/AuthForm";
import type { Mode } from "./components/AuthForm";
import { Directory } from "./components/Directory";
import "./App.css";

type Session = { email: string; token: string };
const EMAIL_KEY = "employee-directory-email";

export default function App() {
  const [session, setSession] = useState<Session | null>(() => {
    const email = localStorage.getItem(EMAIL_KEY);
    const token = tokenStore.get();
    return email && token ? { email, token } : null;
  });
  const [mode, setMode] = useState<Mode>("login");
  function authenticated(email: string, token: string) {
    localStorage.setItem(EMAIL_KEY, email);
    setSession({ email, token });
  }
  function logout() {
    tokenStore.clear();
    localStorage.removeItem(EMAIL_KEY);
    setSession(null);
    setMode("login");
  }
  return session ? (
    <Directory email={session.email} onLogout={logout} />
  ) : (
    <AuthForm
      mode={mode}
      onSuccess={authenticated}
      onModeChange={() => setMode(mode === "login" ? "register" : "login")}
    />
  );
}
