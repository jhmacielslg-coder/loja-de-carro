import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import db, { dbSchema } from "./db.js";
import Store from "./models/Store.js";
import Vehicle from "./models/Vehicle.js";
import {
  ensureBucketExists,
  getMimeType,
  getStorageBucket,
  isSupabaseStorageEnabled,
  uploadBufferToSupabase,
} from "./utils/storage.js";

dotenv.config();

const LOCAL_IMAGES_DIR = path.resolve("public", "images");
const IMAGE_SLOTS = ["image1", "image2", "image3", "image4", "image5"];

async function migrateLocalFile(filename, folder, uploadedCache, stats) {
  const cleanName = path.basename(filename);
  const cacheKey = `${folder}/${cleanName}`;

  if (uploadedCache.has(cacheKey)) {
    return uploadedCache.get(cacheKey);
  }

  const localPath = path.join(LOCAL_IMAGES_DIR, cleanName);
  if (!fs.existsSync(localPath)) {
    console.warn(`Arquivo local não encontrado (pulando): ${cleanName}`);
    stats.missing += 1;
    return null;
  }

  const buffer = await fs.promises.readFile(localPath);
  const objectPath = `${dbSchema}/${folder}/${cleanName}`;
  const publicUrl = await uploadBufferToSupabase(buffer, objectPath, getMimeType(cleanName));
  uploadedCache.set(cacheKey, publicUrl);
  stats.uploaded += 1;
  return publicUrl;
}

async function run() {
  if (!isSupabaseStorageEnabled()) {
    console.error(
      "Erro: configure SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no backend/.env antes de migrar as imagens."
    );
    process.exit(1);
  }

  await db.authenticate();
  await ensureBucketExists();
  console.log(`Conectado ao schema "${dbSchema}" e bucket "${getStorageBucket()}".`);

  const uploadedCache = new Map();
  const stats = { uploaded: 0, alreadyRemote: 0, missing: 0, recordsUpdated: 0 };

  const vehicles = await Vehicle.findAll();
  for (const vehicle of vehicles) {
    const updates = {};
    for (const slot of IMAGE_SLOTS) {
      const value = vehicle[slot];
      if (!value) continue;
      if (value.startsWith("http://") || value.startsWith("https://")) {
        stats.alreadyRemote += 1;
        continue;
      }
      const publicUrl = await migrateLocalFile(value, "vehicles", uploadedCache, stats);
      if (publicUrl) {
        updates[slot] = publicUrl;
      }
    }

    if (Object.keys(updates).length > 0) {
      await vehicle.update(updates);
      stats.recordsUpdated += 1;
    }
  }

  const stores = await Store.findAll();
  for (const store of stores) {
    const value = store.image1;
    if (!value || value === "store_default.png") continue;
    if (value.startsWith("http://") || value.startsWith("https://")) {
      stats.alreadyRemote += 1;
      continue;
    }
    const publicUrl = await migrateLocalFile(value, "stores", uploadedCache, stats);
    if (publicUrl) {
      await store.update({ image1: publicUrl });
      stats.recordsUpdated += 1;
    }
  }

  console.log("Migração concluída:", stats);
  await db.close();
}

run().catch((err) => {
  console.error("Falha na migração de imagens:", err);
  process.exit(1);
});
