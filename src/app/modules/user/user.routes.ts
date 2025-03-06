import express from "express";
import { UserControllers } from "./user.controller";
import { UserRoleEnum } from "@prisma/client";
import auth from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import { UserValidations } from "./user.validation";
import { fileUploader } from "../../helpers/fileUploader";
import parseBodyData from "../../../helpers/parseBodyData";
const router = express.Router();

router.post("/register", UserControllers.registerUser);
router.get(
  "/",
  auth('SUPERADMIN', 'ADMIN'),
  UserControllers.getAllUsers
);

router.get("/me", auth(), UserControllers.getMyProfile);
router.get(
  "/:id",
  auth("ADMIN", "SUPERADMIN"),
  UserControllers.getSpecificUser
);
router.put(
  "/update-profile",
  auth("CUSTOMER", "OWNER", "ADMIN"),
  fileUploader.uploadProfileImage,
  parseBodyData,
  UserControllers.updateMyProfile
);
router.put(
  "/:id",
  validateRequest(UserValidations.userStatusSchema),
  auth("SUPERADMIN", "ADMIN"),
  UserControllers.updateUserStatus
);

router.patch("/location", auth(), UserControllers.updateLocationController)

export const UserRouters = router;
