import multer from "multer";
import fs from "fs/promises";
import path from "path";
import AppError from "./AppError.js";

const publicFolderPath = path.join(
  import.meta.dirname,
  "..",
  "..",
  "public",
  "upload-temp",
);
await fs.mkdir(publicFolderPath, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, publicFolderPath);
  },
  filename: (req, file, cb) => {
    cb(
      null,
      `${file.filename}-${Date.now()}-${Math.random()}${path.extname(file.originalname)}`,
    );
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp/;
  const extname = allowedTypes.test(file.originalname.toLowerCase());
  const mimeType = allowedTypes.test(file.mimetype);

  if (extname && mimeType) {
    cb(null, true);
  } else {
    cb(
      new AppError("Only JPEG, PNG, WebP, and JPG images are allowed."),
      false,
    );
  }
};

export const uploadToTemp = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});
