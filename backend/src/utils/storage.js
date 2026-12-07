import fs from "fs";
import path from "path";
import { dbSchema } from "../db.js";

const LOCAL_UPLOAD_DIR = path.resolve("public", "images");

const MIME_BY_EXT = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

let ensuredBucketKey = null;

function getSupabaseUrl() {
  return (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
}

function getSupabaseKey() {
  return (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ""
  ).trim();
}

export function getStorageBucket() {
  return (process.env.SUPABASE_STORAGE_BUCKET || "vehicle-images").trim() || "vehicle-images";
}

export function isSupabaseStorageEnabled() {
  return Boolean(getSupabaseUrl() && getSupabaseKey());
}

export function getMimeType(filename, fallback = "application/octet-stream") {
  const ext = path.extname(filename || "").toLowerCase();
  return MIME_BY_EXT[ext] || fallback;
}

function buildHeaders(extra = {}) {
  const key = getSupabaseKey();
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    ...extra,
  };
}

export async function ensureBucketExists() {
  const url = getSupabaseUrl();
  const bucket = getStorageBucket();
  const cacheKey = `${url}:${bucket}`;
  if (ensuredBucketKey === cacheKey) return;

  const checkRes = await fetch(`${url}/storage/v1/bucket/${encodeURIComponent(bucket)}`, {
    method: "GET",
    headers: buildHeaders(),
  });

  if (checkRes.ok) {
    ensuredBucketKey = cacheKey;
    return;
  }

  const createRes = await fetch(`${url}/storage/v1/bucket`, {
    method: "POST",
    headers: buildHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({
      id: bucket,
      name: bucket,
      public: true,
    }),
  });

  if (createRes.ok || createRes.status === 409) {
    ensuredBucketKey = cacheKey;
    return;
  }

  const errBody = await createRes.text().catch(() => "");
  throw new Error(`Falha ao garantir bucket "${bucket}" na Supabase (${createRes.status}): ${errBody}`);
}

export async function uploadBufferToSupabase(buffer, objectPath, contentType) {
  await ensureBucketExists();
  const url = getSupabaseUrl();
  const bucket = getStorageBucket();
  const encodedPath = objectPath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  const uploadRes = await fetch(`${url}/storage/v1/object/${encodeURIComponent(bucket)}/${encodedPath}`, {
    method: "POST",
    headers: buildHeaders({
      "Content-Type": contentType || "application/octet-stream",
      "x-upsert": "true",
    }),
    body: buffer,
  });

  if (!uploadRes.ok) {
    const errBody = await uploadRes.text().catch(() => "");
    throw new Error(`Erro no upload para Supabase Storage (${uploadRes.status}): ${errBody}`);
  }

  return `${url}/storage/v1/object/public/${encodeURIComponent(bucket)}/${encodedPath}`;
}

export async function persistUploadedImage(file, folder = "vehicles") {
  const ext = path.extname(file.originalname || "").toLowerCase() || ".png";
  const filename = `${Date.now()}-${Math.floor(Math.random() * 10000)}${ext}`;

  if (isSupabaseStorageEnabled()) {
    const objectPath = `${dbSchema}/${folder}/${filename}`;
    const contentType = file.mimetype || getMimeType(filename);
    return await uploadBufferToSupabase(file.buffer, objectPath, contentType);
  }

  await fs.promises.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
  await fs.promises.writeFile(path.join(LOCAL_UPLOAD_DIR, filename), file.buffer);
  return filename;
}

export async function deleteStoredImage(imageValue) {
  if (!imageValue || imageValue === "store_default.png") return;

  try {
    if (imageValue.startsWith("http://") || imageValue.startsWith("https://")) {
      if (!isSupabaseStorageEnabled()) return;
      const url = getSupabaseUrl();
      const bucket = getStorageBucket();
      const publicPrefix = `${url}/storage/v1/object/public/${encodeURIComponent(bucket)}/`;
      if (!imageValue.startsWith(publicPrefix)) return;

      const objectPath = decodeURIComponent(imageValue.slice(publicPrefix.length));
      await fetch(`${url}/storage/v1/object/${encodeURIComponent(bucket)}`, {
        method: "DELETE",
        headers: buildHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ prefixes: [objectPath] }),
      });
      return;
    }

    const localPath = path.join(LOCAL_UPLOAD_DIR, path.basename(imageValue));
    await fs.promises.unlink(localPath).catch(() => {});
  } catch (err) {
    console.warn("Aviso ao limpar imagem antiga:", err.message);
  }
}
