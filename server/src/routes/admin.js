import express from "express";
import { prisma } from "../lib/prisma.js";
import { hashPassword } from "../lib/security.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import { validateBody, adminCreateUserSchema, adminCreateStoreSchema } from "../lib/validators.js";

export const adminRouter = express.Router();
adminRouter.use(requireAuth, requireRole("ADMIN"));

adminRouter.get("/dashboard", async (req, res) => {
  const [totalUsers, totalStores, totalRatings] = await Promise.all([
    prisma.user.count(),
    prisma.store.count(),
    prisma.rating.count()
  ]);
  res.json({ totalUsers, totalStores, totalRatings });
});

adminRouter.post("/stores", validateBody(adminCreateStoreSchema), async (req, res) => {
  const store = await prisma.store.create({ data: req.validated });
  res.json(store);
});

adminRouter.post("/users", validateBody(adminCreateUserSchema), async (req, res) => {
  const { name, email, address, password, role, storeId } = req.validated;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ error: "EmailAlreadyInUse" });

  if (role === "OWNER" && !storeId) return res.status(400).json({ error: "OWNER_requires_storeId" });
  if (role !== "OWNER" && storeId) return res.status(400).json({ error: "Only_OWNER_can_have_storeId" });

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: { name, email, address, passwordHash, role, storeId: storeId ?? null },
    select: { id: true, name: true, email: true, address: true, role: true, storeId: true }
  });

  res.json(user);
});

function parseListQuery(query, allowed, def = "createdAt") {
  const page = Math.max(parseInt(query.page || "1", 10), 1);
  const limit = Math.min(Math.max(parseInt(query.limit || "10", 10), 1), 50);
  const sortBy = allowed.includes(query.sortBy) ? query.sortBy : def;
  const sortDir = query.sortDir === "asc" ? "asc" : "desc";
  return { page, limit, sortBy, sortDir };
}

adminRouter.get("/users", async (req, res) => {
  const { page, limit, sortBy, sortDir } = parseListQuery(req.query, ["name", "email", "address", "role", "createdAt"]);
  const { name, email, address, role } = req.query;

  const where = {
    AND: [
      name ? { name: { contains: String(name), mode: "insensitive" } } : {},
      email ? { email: { contains: String(email), mode: "insensitive" } } : {},
      address ? { address: { contains: String(address), mode: "insensitive" } } : {},
      role ? { role: String(role) } : {}
    ]
  };

  const [total, items] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: { [sortBy]: sortDir },
      skip: (page - 1) * limit,
      take: limit,
      select: { id: true, name: true, email: true, address: true, role: true, storeId: true, createdAt: true }
    })
  ]);

  res.json({ total, page, limit, items });
});

adminRouter.get("/stores", async (req, res) => {
  const { page, limit, sortBy, sortDir } = parseListQuery(req.query, ["name", "email", "address", "createdAt"]);
  const { name, email, address } = req.query;

  const where = {
    AND: [
      name ? { name: { contains: String(name), mode: "insensitive" } } : {},
      email ? { email: { contains: String(email), mode: "insensitive" } } : {},
      address ? { address: { contains: String(address), mode: "insensitive" } } : {}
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
  const grouped = await prisma.rating.groupBy({
    by: ["storeId"],
    where: { storeId: { in: storeIds } },
    _avg: { rating: true },
    _count: { rating: true }
  });

  const map = new Map(grouped.map(g => [g.storeId, { avg: g._avg.rating, count: g._count.rating }]));

  res.json({
    total,
    page,
    limit,
    items: stores.map(s => ({
      ...s,
      overallRating: map.get(s.id)?.avg ?? null,
      ratingCount: map.get(s.id)?.count ?? 0
    }))
  });
});
