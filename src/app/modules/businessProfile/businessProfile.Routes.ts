import { Router } from "express";
import auth from "../../middlewares/auth";
import { UserRoleEnum } from "@prisma/client";
import validateRequest from "../../middlewares/validateRequest";
import businessProfileValidation from "./businessProfile.Validation";
import { businessProfileController } from "./businessProfile.Controller";
import { fileUploader } from "../../helpers/fileUploader";
import parseBodyData from "../../../helpers/parseBodyData";

const route = Router()

route.post("/create", auth(UserRoleEnum.OWNER), fileUploader.businessProfileImage, parseBodyData, validateRequest(businessProfileValidation), businessProfileController.createBusinessProfileController)

route.get("/", businessProfileController.getBusinessProfileController)
route.get("/my-business", auth(UserRoleEnum.OWNER), businessProfileController.getMyBusinessProfileController)
route.get("/single/:id", businessProfileController.getSingleBusinessProfileController)
route.put("/:id", auth(UserRoleEnum.OWNER), fileUploader.businessProfileImage, parseBodyData, validateRequest(businessProfileValidation), businessProfileController.updateBusinessProfileController)
route.delete("/:id", auth(UserRoleEnum.OWNER), businessProfileController.deleteBusinessProfileController)

export const businessProfileRoutes = route