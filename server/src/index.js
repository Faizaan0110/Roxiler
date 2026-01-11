import "dotenv/config";
import express from "express";
import cors from "cors";

import { authRouter } from "./routes/auth.js";
import { adminRouter } from "./routes/admin.js";
import { storesRouter } from "./routes/stores.js";
import { ratingsRouter } from "./routes/ratings.js";
import { ownerRouter } from "./routes/owner.js";

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN }));
app.use(express.json());

app.get("/health", (req, res) => res.json({ ok: true }));

app.use("/auth", authRouter);
app.use("/admin", adminRouter);
app.use("/stores", storesRouter);
app.use("/", ratingsRouter);
app.use("/owner", ownerRouter);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
