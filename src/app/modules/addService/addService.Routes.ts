import { Router } from "express";
import auth from "../../middlewares/auth";
import { UserRoleEnum } from "@prisma/client";
import validateRequest from "../../middlewares/validateRequest";
import serviceValidation from "./addService.Validation";
// import parseBodyData from "../../../helpars/parseBodyData";
import { serviceController } from "./addService.Controller";
import { fileUploader } from "../../helpers/fileUploader";
import parseBodyData from "../../../helpers/parseBodyData";

const route = Router()

route.post("/create", auth(UserRoleEnum.OWNER), fileUploader.serviceImage, parseBodyData, validateRequest(serviceValidation), serviceController.addServiceController)

route.get("/", serviceController.getAllServiceController)
route.get("/single/:id", serviceController.getSingleServiceController)
route.put("/:id", auth(UserRoleEnum.OWNER), fileUploader.serviceImage, parseBodyData, validateRequest(serviceValidation), serviceController.updateServiceController)
route.delete("/:id", auth(UserRoleEnum.OWNER), serviceController.deleteServiceController)
route.get("/my-service", auth(UserRoleEnum.OWNER), serviceController.getMyServiceController)


export const serviceRoutes = route