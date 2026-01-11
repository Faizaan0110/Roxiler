import express from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import { validateBody, rateSchema } from "../lib/validators.js";

export const ratingsRouter = express.Router();

ratingsRouter.post("/stores/:storeId/rating", requireAuth, requireRole("USER"), validateBody(rateSchema), async (req, res) => {
  const storeId = req.params.storeId;

  const store = await prisma.store.findUnique({ where: { id: storeId } });
  if (!store) return res.status(404).json({ error: "StoreNotFound" });

  const ratingValue = req.validated.rating;

  const r = await prisma.rating.upsert({
    where: { userId_storeId: { userId: req.user.id, storeId } },
    create: { userId: req.user.id, storeId, rating: ratingValue },
    update: { rating: ratingValue }
  });

  res.json({ success: true, rating: r.rating });
});
