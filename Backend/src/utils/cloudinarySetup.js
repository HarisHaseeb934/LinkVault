import { v2 as cloudinary } from "cloudinary";
import fs from "fs/promises";

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET,
});

export const uploadOnCloudinary = async (filePath) => {
  try {
    if (!filePath) return null;
    const result = await cloudinary.uploader.upload(filePath, {
      folder: "linkVault",
    });
    return result;
  } catch (error) {
  } finally {
    try {
      await fs.unlink(filePath);
    } catch (error) {
      if (error.name !== "ENDENT") {
        console.error("Failed to delete temporary file:", unlinkErr);
      }
    }
  }
};
