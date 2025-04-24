import { Router } from "express";
import auth from "../../middlewares/auth";
import { UserRoleEnum } from "@prisma/client";
import { businessProfileFormController } from "./businessProfileForm.Controller";

const route  = Router()

route.post('/create', auth(UserRoleEnum.OWNER), businessProfileFormController.createBusinessProfileFormController)

route.get("/:id", auth(), businessProfileFormController.getBusinessProfileFormController)


export const businessProfileFormRoutes = route