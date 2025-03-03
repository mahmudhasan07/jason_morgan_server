import express from "express";
import { UserControllers } from "./user.controller";
import { UserRoleEnum } from "@prisma/client";
import auth from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import { UserValidations } from "./user.validation";
import { fileUploader } from "../../helpers/fileUploader";
import parseBodyData from "../../../helpars/parseBodyData";
const router = express.Router();

router.post("/register", UserControllers.registerUser);
router.get(
  "/",
  auth('SUPERADMIN', 'ADMIN'),
  UserControllers.getAllUsers
);

router.get("/me", auth('SUPERADMIN',"CUSTOMER", "OWNER", "ADMIN"), UserControllers.getMyProfile);
router.get('/:id', auth("ADMIN", 'SUPERADMIN'), UserControllers.getSpecificUser);
router.put(
  '/update-profile',
  auth('SUPERADMIN',"CUSTOMER", "OWNER", "ADMIN"),
  fileUploader.uploadprofileImage,
  parseBodyData,
  UserControllers.updateMyProfile
);
router.put("/:id", validateRequest(UserValidations.userStatusSchema), auth("SUPERADMIN"), UserControllers.updateUserStatus)

export const UserRouters = router;
