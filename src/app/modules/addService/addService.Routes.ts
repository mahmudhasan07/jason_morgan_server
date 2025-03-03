import { Router } from "express";
import auth from "../../middlewares/auth";
import { UserRoleEnum } from "@prisma/client";
import validateRequest from "../../middlewares/validateRequest";
import serviceValidation from "./addService.Validation";

const route = Router()

route.post("/create", auth(UserRoleEnum.OWNER), validateRequest(serviceValidation))


export const addServiceRoutes = route