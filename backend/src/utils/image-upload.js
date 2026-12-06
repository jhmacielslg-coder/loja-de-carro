import multer from "multer";
import path from "path";
import fs from "fs";

const uploadDir = path.resolve("public", "images");
fs.mkdirSync(uploadDir, { recursive: true });

const imageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.floor(Math.random() * 10000)}${ext}`);
  },
});

const imageUpload = multer({
  storage: imageStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB por imagem
  },
  fileFilter(req, file, cb) {
    if (!file.originalname.match(/\.(png|jpeg|jpg|webp)$/i)) {
      return cb(new Error("Por favor, envie apenas imagens PNG, JPG, JPEG ou WEBP!"));
    }
    cb(null, true);
  },
});

export default imageUpload;
