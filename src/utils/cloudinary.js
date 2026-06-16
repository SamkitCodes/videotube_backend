import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

// Configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadOnCloudinary = async function (localFilePath) {
  try {
    if (!localFilePath) return null;
    const response = await cloudinary.uploader.upload(localFilePath, {
      resource_type: "auto",
    });
    console.log("Upload Successful " + response.url);

    return response;
  } catch (error) {
    console.log("Cloudinary upload error ", error);
    return null;
  } finally {
    if (localFilePath) {
      fs.unlinkSync(localFilePath);
    }
  }
};

const deleteFromCloudinary = async (publicID) => {
  try {
    const resolved = await cloudinary.uploader.destroy(publicID);
    console.log("Deletedfrom cloudinary: ", publicID);
  } catch (error) {
    console.log("Error deleting from cloudinary");
    return null;
  }
};

export { uploadOnCloudinary, deleteFromCloudinary };
