import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
const signingSecret = getSigningSecret();
function getSigningSecret(): string {
  const value = process.env.JWT_SECRET;
  if (!value) {
    throw new Error("JWT_SECRET must be configured before starting the server");
  }
  return value;
}
export type AuthUser = { userId: number; email: string };
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}
export function signToken(user: AuthUser): string {
  return jwt.sign(user, signingSecret, { expiresIn: "24h" });
}
export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const header = req.header("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) {
    res.status(401).json({ error: "Требуется авторизация" });
    return;
  }
  try {
    req.user = jwt.verify(token, signingSecret) as unknown as AuthUser;
    next();
  } catch {
    res.status(401).json({ error: "Недействительный или истёкший токен" });
  }
}
