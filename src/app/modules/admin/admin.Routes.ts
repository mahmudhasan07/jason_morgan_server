import { Router } from "express";
import auth from "../../middlewares/auth";
import { UserRoleEnum } from "@prisma/client";
import { adminController } from "./admin.Controller";

const route = Router()

route.get("/", 
    // auth(UserRoleEnum.SUPERADMIN), 
    adminController.allUsersController )
route.get("/:id", 
    // auth(UserRoleEnum.SUPERADMIN), 
    adminController.userDetailsController )

export const adminRoutes = route