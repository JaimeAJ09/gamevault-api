
//Utyilizamos Cloudinary para imagenes de perfil de los usuarios
import { v2 as cloudinary } from "cloudinary";

export const connectCloudinary = async () => {
    try {
        const { 
            CLOUDINARY_CLOUD_NAME,
            CLOUDINARY_API_KEY,
            CLOUDINARY_API_SECRET
        } = process.env;

        if (
            !CLOUDINARY_CLOUD_NAME ||
            !CLOUDINARY_API_KEY ||
            !CLOUDINARY_API_SECRET
        ) {
            throw new Error("Missing Cloudinary environment variables");
        }

        cloudinary.config({
            cloud_name: CLOUDINARY_CLOUD_NAME,
            api_key: CLOUDINARY_API_KEY,
            api_secret: CLOUDINARY_API_SECRET,
            secure: true
        });

        await cloudinary.api.ping();

        console.log("Connected to Cloudinary");
    } catch (error) {
        console.error(
            "Error connecting to Cloudinary:",
            error?.message ||
            error?.error?.message ||
            "Unknown Cloudinary error"
        );

        console.error(
            "HTTP status:",
            error?.http_code || error?.error?.http_code || "Unknown"
        );

        process.exit(1);
    }
};

export default cloudinary;