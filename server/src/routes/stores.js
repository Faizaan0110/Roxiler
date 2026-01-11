import express from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";

export const storesRouter = express.Router();

storesRouter.get("/", requireAuth, requireRole("USER", "ADMIN", "OWNER"), async (req, res) => {
  const page = Math.max(parseInt(req.query.page || "1", 10), 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit || "10", 10), 1), 50);

  const sortByAllowed = ["name", "email", "address", "createdAt"];
  const sortBy = sortByAllowed.includes(req.query.sortBy) ? req.query.sortBy : "createdAt";
  const sortDir = req.query.sortDir === "asc" ? "asc" : "desc";

  const name = req.query.name ? String(req.query.name) : "";
  const address = req.query.address ? String(req.query.address) : "";

  const where = {
    AND: [
      name ? { name: { contains: name, mode: "insensitive" } } : {},
      address ? { address: { contains: address, mode: "insensitive" } } : {}
    ]
  };

  const [total, stores] = await Promise.all([
    prisma.store.count({ where }),
    prisma.store.findMany({
      where,
      orderBy: { [sortBy]: sortDir },
      skip: (page - 1) * limit,
      take: limit
    })
  ]);

  const storeIds = stores.map(s => s.id);

  const [groupedAvg, myRatings] = await Promise.all([
    prisma.rating.groupBy({
      by: ["storeId"],
      where: { storeId: { in: storeIds } },
      _avg: { rating: true }
    }),
    prisma.rating.findMany({
      where: { storeId: { in: storeIds }, userId: req.user.id },
      select: { storeId: true, rating: true }
    })
  ]);

  const avgMap = new Map(groupedAvg.map(g => [g.storeId, g._avg.rating ?? null]));
  const myMap = new Map(myRatings.map(r => [r.storeId, r.rating]));

  res.json({
    total,
    page,
    limit,
    items: stores.map(s => ({
      id: s.id,
      name: s.name,
      email: s.email,
      address: s.address,
      overallRating: avgMap.get(s.id) ?? null,
      myRating: myMap.get(s.id) ?? null
    }))
  });
});
