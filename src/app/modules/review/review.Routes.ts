import { Router } from "express";
import auth from "../../middlewares/auth";
import { UserRoleEnum } from "@prisma/client";
import { reviewController } from "./review.Controller";

const route = Router()

route.post("/create", auth(UserRoleEnum.CUSTOMER), reviewController.createReviewController)

export const reviewRoutes = route