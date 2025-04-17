import { Router } from "express";
import auth from "../../middlewares/auth";
import { UserRoleEnum } from "@prisma/client";
import validateRequest from "../../middlewares/validateRequest";
import { serviceController } from "./service.Controller";
import { fileUploader } from "../../helpers/fileUploader";
import parseBodyData from "../../../helpers/parseBodyData";
import { serviceValidation } from "./service.Validation";

const route = Router()

route.post("/create", auth(UserRoleEnum.OWNER), fileUploader.serviceImage, parseBodyData, validateRequest(serviceValidation.createServiceValidation), serviceController.addServiceController)

route.get("/", serviceController.getAllServiceController)
route.get("/single/:id", serviceController.getSingleServiceController)
route.put("/:id", auth(UserRoleEnum.OWNER), fileUploader.serviceImage, parseBodyData, validateRequest(serviceValidation.updateServiceValidation), serviceController.updateServiceController)
route.delete("/:id", auth(UserRoleEnum.OWNER), serviceController.deleteServiceController)
route.get("/my-service", auth(UserRoleEnum.OWNER), serviceController.getMyServiceController)
route.get("/search", serviceController.getServiceSearchController)
route.get("/offer", auth(), serviceController.getOfferServiceController)
route.get("/owner-offer", auth(UserRoleEnum.OWNER), serviceController.getOwnerOfferServiceController)


export const serviceRoutes = route