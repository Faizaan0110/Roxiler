import express from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { validateBody, updateMeSchema } from "../lib/validators.js";

export const meRouter = express.Router();

meRouter.get("/me", requireAuth, async (req, res) => {
  const me = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { id: true, name: true, email: true, address: true, role: true, createdAt: true },
  });
  res.json(me);
});

meRouter.put("/me", requireAuth, validateBody(updateMeSchema), async (req, res) => {
  const updated = await prisma.user.update({
    where: { id: req.user.id },
    data: req.validated,
    select: { id: true, name: true, email: true, address: true, role: true, createdAt: true },
  });
  res.json(updated);
});
