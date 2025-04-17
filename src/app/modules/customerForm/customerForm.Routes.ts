import { Router } from "express";
import { customerFormController } from "./customerForm.Controller";
import validateRequest from "../../middlewares/validateRequest";
import { customerFormValidation } from "./customerForm.Validation";
import { fileUploader } from "../../helpers/fileUploader";
import auth from "../../middlewares/auth";
import { UserRoleEnum } from "@prisma/client";
import parseBodyData from "../../../helpers/parseBodyData";

const route = Router()

route.post("/create", auth(UserRoleEnum.CUSTOMER), fileUploader.customerFormImage, parseBodyData, validateRequest(customerFormValidation), customerFormController.createCustomerController)

route.get("/:id", auth(UserRoleEnum.CUSTOMER, UserRoleEnum.OWNER), customerFormController.getMyServiceFromController)

export const customerFormRoutes = route

