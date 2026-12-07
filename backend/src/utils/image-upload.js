import multer from "multer";
import path from "path";

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB por imagem
  },
  fileFilter(req, file, cb) {
    if (!path.basename(file.originalname || "").match(/\.(png|jpeg|jpg|webp)$/i)) {
      return cb(new Error("Por favor, envie apenas imagens PNG, JPG, JPEG ou WEBP!"));
    }
    cb(null, true);
  },
});

export default imageUpload;
