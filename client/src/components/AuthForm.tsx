import { FormEvent, useState } from "react";
import { api, tokenStore } from "../api";

export type Mode = "login" | "register";

export function AuthForm({
  mode,
  onSuccess,
  onModeChange,
}: {
  mode: Mode;
  onSuccess: (email: string, token: string) => void;
  onModeChange: () => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result =
        mode === "login"
          ? await api.login(email, password)
          : await api.register(email, password);
      tokenStore.set(result.token);
      onSuccess(result.user.email, result.token);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Попробуйте ещё раз");
    } finally {
      setLoading(false);
    }
  }
  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="eyebrow">PEOPLE / DIRECTORY</div>
        <h1>{mode === "login" ? "Вход" : "Регистрация"}</h1>
        <p className="muted">
          {mode === "login"
            ? "Войдите, чтобы открыть командный справочник."
            : "Регистрация займёт меньше минуты."}
        </p>
        <form onSubmit={submit} className="stack">
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@company.ru"
              required
            />
          </label>
          <label>
            Пароль
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Минимум 6 символов"
              minLength={6}
              required
            />
          </label>
          {error && <div className="error-message">{error}</div>}
          <button disabled={loading}>
            {loading
              ? "Проверяем…"
              : mode === "login"
                ? "Войти в кабинет"
                : "Зарегистрироваться"}
          </button>
        </form>
        <button className="text-button" onClick={onModeChange}>
          {mode === "login"
            ? "Нет аккаунта? Зарегистрироваться"
            : "Уже есть аккаунт? Войти"}
        </button>
      </section>
    </main>
  );
}
