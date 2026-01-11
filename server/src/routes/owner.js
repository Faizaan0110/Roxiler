import express from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";

export const ownerRouter = express.Router();

ownerRouter.get("/dashboard", requireAuth, requireRole("OWNER"), async (req, res) => {
  const owner = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { id: true, storeId: true }
  });
  if (!owner?.storeId) return res.status(400).json({ error: "OwnerHasNoStore" });

  const store = await prisma.store.findUnique({ where: { id: owner.storeId } });
  if (!store) return res.status(404).json({ error: "StoreNotFound" });

  const [agg, ratings] = await Promise.all([
    prisma.rating.aggregate({ where: { storeId: owner.storeId }, _avg: { rating: true } }),
    prisma.rating.findMany({
      where: { storeId: owner.storeId },
      orderBy: { updatedAt: "desc" },
      select: { rating: true, updatedAt: true, user: { select: { id: true, name: true, email: true } } }
    })
  ]);

  res.json({
    store,
    avgRating: agg._avg.rating ?? null,
    raters: ratings.map(r => ({
      userId: r.user.id,
      name: r.user.name,
      email: r.user.email,
      rating: r.rating,
      updatedAt: r.updatedAt
    }))
  });
});
