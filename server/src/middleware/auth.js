import { verifyToken } from "../lib/security.js";

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Unauthorized" });

  try {
    req.user = verifyToken(token); // { id, role }
    next();
  } catch {
    return res.status(401).json({ error: "InvalidToken" });
  }
}
