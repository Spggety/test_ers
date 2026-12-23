import { Router } from "express";
import bcrypt from "bcryptjs";
import { createUser, findUserByEmail } from "../db";
import { signToken } from "../auth";

export const authRouter = Router();

function credentials(
  body: unknown,
): { email: string; password: string } | null {
  if (!body || typeof body !== "object") return null;
  const value = body as Record<string, unknown>;
  if (
    typeof value.email !== "string" ||
    typeof value.password !== "string" ||
    !value.email.trim() ||
    !value.password.trim()
  ) {
    return null;
  }
  return { email: value.email.trim().toLowerCase(), password: value.password };
}

function response(user: { id: number; email: string }) {
  return {
    token: signToken({ userId: user.id, email: user.email }),
    user: { email: user.email },
  };
}

authRouter.post("/register", async (req, res) => {
  const input = credentials(req.body);
  if (!input || input.password.length < 6) {
    res.status(400).json({
      error: "Введите корректный email и пароль минимум из 6 символов",
    });
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) {
    res.status(400).json({ error: "Некорректный email" });
    return;
  }
  if (findUserByEmail(input.email)) {
    res
      .status(409)
      .json({ error: "Пользователь с таким email уже существует" });
    return;
  }
  const passwordHash = await bcrypt.hash(input.password, 10);
  res.status(201).json(response(createUser(input.email, passwordHash)));
});

authRouter.post("/login", async (req, res) => {
  const input = credentials(req.body);
  const user = input ? findUserByEmail(input.email) : undefined;
  if (!user || !(await bcrypt.compare(input!.password, user.passwordHash))) {
    res.status(401).json({ error: "Неверный email или пароль" });
    return;
  }
  res.json(response(user));
});
