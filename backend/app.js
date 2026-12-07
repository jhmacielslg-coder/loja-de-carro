import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import db, { dbSchema } from "./src/db.js";
import { getStorageBucket, isSupabaseStorageEnabled } from "./src/utils/storage.js";
import clientRoutes from "./src/routes/ClientRoutes.js";
import storeRoutes from "./src/routes/StoreRoutes.js";
import vehicleRoutes from "./src/routes/VehicleRoutes.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5000);
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:3000")
  .split(",")
  .map((item) => item.trim())
  .filter(Boolean);

const imagesDir = path.resolve("public", "images");
fs.mkdirSync(imagesDir, { recursive: true });

app.use(express.json());
app.use(express.static("public"));
app.use(
  cors({
    credentials: true,
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origem não permitida pelo CORS"));
    },
  })
);

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", schema: dbSchema });
});

app.use("/client", clientRoutes);
app.use("/store", storeRoutes);
app.use("/vehicle", vehicleRoutes);

app.use((err, req, res, next) => {
  if (!err) return next();
  console.error("Erro na requisição:", err.message);
  return res.status(err.status || 400).json({ message: err.message || "Erro na requisição" });
});

async function startServer() {
  try {
    await db.authenticate();
    if (dbSchema !== "public") {
      await db.createSchema(dbSchema).catch(() => {});
    }
    await db.sync();
    await db.query(`ALTER TABLE "${dbSchema}"."vehicles" ALTER COLUMN "plate" DROP NOT NULL;`).catch(() => {});
    await db.query(`ALTER TABLE "${dbSchema}"."vehicles" ALTER COLUMN "chassis" DROP NOT NULL;`).catch(() => {});
    await db.query(`ALTER TABLE "${dbSchema}"."vehicles" ADD COLUMN IF NOT EXISTS "description" TEXT;`).catch(() => {});
    await db.query(`ALTER TABLE "${dbSchema}"."vehicles" ADD COLUMN IF NOT EXISTS "image4" VARCHAR(255);`).catch(() => {});
    await db.query(`ALTER TABLE "${dbSchema}"."vehicles" ADD COLUMN IF NOT EXISTS "image5" VARCHAR(255);`).catch(() => {});
    await db.query(`ALTER TABLE "${dbSchema}"."stores" ADD COLUMN IF NOT EXISTS "accentColor" VARCHAR(32);`).catch(() => {});
    await db.query(`ALTER TABLE "${dbSchema}"."stores" ADD COLUMN IF NOT EXISTS "backgroundColor" VARCHAR(32);`).catch(() => {});
    await db.query(`ALTER TABLE "${dbSchema}"."stores" ADD COLUMN IF NOT EXISTS "financingRateMonthly" DOUBLE PRECISION;`).catch(() => {});
    await db.query(`ALTER TABLE "${dbSchema}"."stores" ADD COLUMN IF NOT EXISTS "financingDownPaymentPercent" DOUBLE PRECISION;`).catch(() => {});
    await db.query(`ALTER TABLE "${dbSchema}"."stores" ADD COLUMN IF NOT EXISTS "financingDefaultMonths" INTEGER;`).catch(() => {});
    await db.query(`ALTER TABLE "${dbSchema}"."stores" ADD COLUMN IF NOT EXISTS "financingInstallmentOptions" VARCHAR(120);`).catch(() => {});
    await db.query(`ALTER TABLE "${dbSchema}"."stores" ADD COLUMN IF NOT EXISTS "financingFixedFee" DOUBLE PRECISION;`).catch(() => {});
    await db.query(`ALTER TABLE "${dbSchema}"."stores" ADD COLUMN IF NOT EXISTS "financingNote" VARCHAR(255);`).catch(() => {});
    console.log(`Banco PostgreSQL conectado (schema: ${dbSchema})`);
  } catch (error) {
    console.error("Aviso: não foi possível conectar ao PostgreSQL na inicialização:", error.message);
  }

  app.listen(PORT, () => {
    const storageMode = isSupabaseStorageEnabled()
      ? `Supabase Storage (bucket: ${getStorageBucket()})`
      : "Disco local (public/images)";
    console.log(`Servidor iniciado na porta ${PORT} | Imagens: ${storageMode}`);
  });
}

startServer();
