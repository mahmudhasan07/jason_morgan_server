import express from "express";
import { UserControllers } from "./user.controller";
import { UserRoleEnum } from "@prisma/client";
import auth from "../../middlewares/auth";
const router = express.Router();

router.post("/register", UserControllers.registerUser);
router.get(
  "/",
  auth(UserRoleEnum.SUPERADMIN, UserRoleEnum.ADMIN),
  UserControllers.getAllUsers
);

router.get("/me", auth(), UserControllers.getMyProfile);
router.get('/:id', auth(UserRoleEnum.ADMIN, UserRoleEnum.SUPERADMIN), UserControllers.getSpecificUser);


export const UserRouters = router;
