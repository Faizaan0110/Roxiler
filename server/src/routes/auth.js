import express from "express";
import { prisma } from "../lib/prisma.js";
import { hashPassword, signToken, verifyPassword } from "../lib/security.js";
import { validateBody, signupSchema, loginSchema, updatePasswordSchema } from "../lib/validators.js";
import { requireAuth } from "../middleware/auth.js";

export const authRouter = express.Router();

authRouter.post("/signup", validateBody(signupSchema), async (req, res) => {
  const { name, email, address, password } = req.validated;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ error: "EmailAlreadyInUse" });

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: { name, email, address, passwordHash, role: "USER" },
    select: { id: true, name: true, email: true, address: true, role: true }
  });

  const token = signToken({ id: user.id, role: user.role });
  res.json({ token, user });
});

authRouter.post("/login", validateBody(loginSchema), async (req, res) => {
  const { email, password } = req.validated;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: "InvalidCredentials" });

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "InvalidCredentials" });

  const token = signToken({ id: user.id, role: user.role });
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, address: user.address, role: user.role }
  });
});

authRouter.patch("/password", requireAuth, validateBody(updatePasswordSchema), async (req, res) => {
  const { oldPassword, newPassword } = req.validated;

  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) return res.status(404).json({ error: "UserNotFound" });

  const ok = await verifyPassword(oldPassword, user.passwordHash);
  if (!ok) return res.status(400).json({ error: "OldPasswordIncorrect" });

  const passwordHash = await hashPassword(newPassword);
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });

  res.json({ success: true });
});
