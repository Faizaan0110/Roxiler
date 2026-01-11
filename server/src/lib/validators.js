import { z } from "zod";

const passwordRegex = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/;

export const signupSchema = z.object({
  name: z.string().min(20).max(60),
  email: z.string().email(),
  address: z.string().max(400),
  password: z.string().regex(passwordRegex, "Password must be 8-16 chars, include 1 uppercase and 1 special char.")
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export const updatePasswordSchema = z.object({
  oldPassword: z.string().min(1),
  newPassword: z.string().regex(passwordRegex, "Password must be 8-16 chars, include 1 uppercase and 1 special char.")
});

export const adminCreateUserSchema = z.object({
  name: z.string().min(20).max(60),
  email: z.string().email(),
  address: z.string().max(400),
  password: z.string().regex(passwordRegex),
  role: z.enum(["ADMIN", "USER", "OWNER"]),
  storeId: z.string().uuid().optional().nullable()
});

export const adminCreateStoreSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email(),
  address: z.string().max(400)
});

export const rateSchema = z.object({
  rating: z.number().int().min(1).max(5)
});

export function validateBody(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "ValidationError", details: parsed.error.flatten() });
    }
    req.validated = parsed.data;
    next();
  };
}
