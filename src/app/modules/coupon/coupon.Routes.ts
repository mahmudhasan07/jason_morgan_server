import { UserRoleEnum } from "@prisma/client";
import { Router } from "express";
import auth from "../../middlewares/auth";
import { couponController } from "./coupon.Controller";


const route = Router()



route.post("/create", auth(UserRoleEnum.ADMIN, UserRoleEnum.SUPERADMIN, UserRoleEnum.OWNER), couponController.createCouponController );

route.get("/check", auth(), couponController.checkCouponController )
route.delete('/:id', auth(UserRoleEnum.ADMIN, UserRoleEnum.SUPERADMIN, UserRoleEnum.OWNER), couponController.deleteCouponController )

export const couponRoutes = route