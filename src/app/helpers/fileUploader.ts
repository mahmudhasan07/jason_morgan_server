// import multer from "multer";
// import path from "path";
// // import prisma from '../shared/prisma';
// const storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     // cb(null, path.join( "/var/www/uploads"));
//     cb(null, path.join(process.cwd(), "uploads"));
//   },
//   filename: async function (req, file, cb) {
//     cb(null, file.originalname);
//   },
// });

// const upload = multer({ storage: storage });

// // upload single image
// const uploadprofileImage = upload.single("profileImage");
// const uploadProductImage = upload.single("productImage");

// // // upload multiple image
// // const uploadmultipeImage = upload.fields([
// //   { name: "profileImage", maxCount: 1 },
// //   { name: "idCardFront", maxCount: 1 },
// //   { name: "idCardBack", maxCount: 1 },
// //   { name: "licenseFront", maxCount: 1 },
// //   { name: "licenseBack", maxCount: 1 },
// //   { name: "kjoreseddelFront", maxCount: 1 },
// //   { name: "kjoreseddelBack", maxCount: 1 },
// //   { name: "image", maxCount: 1 },
// //   { name: "taxiMeter", maxCount: 1 },
// //   { name: "roofLight", maxCount: 1 },
// //   { name: "insurance", maxCount: 1 },
// // ]);

// export const fileUploader = {
//   upload,
//   uploadprofileImage,
//   uploadProductImage,
// };


import multer from "multer";
import { S3Client } from "@aws-sdk/client-s3";
import multerS3 from "multer-s3";

// Configure DigitalOcean Spaces
const s3 = new S3Client({
  endpoint: process.env.DO_SPACE_ENDPOINT,
  region: "nyc3", // Replace with your region
  credentials: {
    accessKeyId: process.env.DO_SPACE_ACCESS_KEY || "", // Store in .env for security
    secretAccessKey: process.env.DO_SPACE_SECRET_KEY || "", // Store in .env for security
  },
});

// Create multer storage for DigitalOcean Spaces
const s3Storage = multerS3({
  s3: s3,
  bucket: process.env.DO_SPACE_BUCKET || "", // Replace with your bucket name
  acl: "public-read", // Ensure files are publicly accessible
  key: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName); // File name in Spaces
  },
});

// Upload image configurations
const upload = multer({ storage: s3Storage });

// Single image uploads
const serviceImage = upload.single("serviceImage");
const uploadProfileImage = upload.single("profileImage")
const customerFormImage = upload.single("customerFormImage");
const businessProfileImage = upload.single("businessProfileImage");
const uploadProductImages = upload.array("productImages");

// Multiple image uploads

export const fileUploader = {
  upload,
  serviceImage,
  uploadProductImages,
  customerFormImage,
  uploadProfileImage,
  businessProfileImage

};


export const getImageUrl = (file : any) => {
  let image = file?.location;
  if (!image || !image.startsWith('http')) {
    image = `https://${process.env.DO_SPACE_BUCKET}.nyc3.digitaloceanspaces.com/${file.key}`;
  }
  return image;
}