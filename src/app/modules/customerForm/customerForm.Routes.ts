import { Router } from "express";
import { customerFormController } from "./customerForm.Controller";
import validateRequest from "../../middlewares/validateRequest";
import { customerFormValidation } from "./customerForm.Validation";
import { fileUploader } from "../../helpers/fileUploader";
import parseBodyData from "../../../helpers/parseBodyData";
import auth from "../../middlewares/auth";
import { UserRoleEnum } from "@prisma/client";

const route = Router()

route.post("/create", auth(UserRoleEnum.CUSTOMER), fileUploader.customerFormImage, parseBodyData, validateRequest(customerFormValidation), customerFormController.createCustomerController)


export const customerFormRoutes = route

