import multer from "multer";
import path from "path";

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (_, file, cb) => {
    const unique = Date.now() + "-" + Math.random();
    cb(null, unique + path.extname(file.originalname));
  }
});

export const uploadFilmAssets = multer({
  storage,
  limits: { fileSize: 487 * 358 }
}).fields([
  { name: "poster", maxCount: 1 },
  { name: "subtitles", maxCount: 1 },
  { name: "gallery", maxCount: 3 }
]);