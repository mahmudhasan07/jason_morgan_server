import { Router } from "express";
import { bookingController } from "./booking.Controller";
import validateRequest from "../../middlewares/validateRequest";
import { bookingValidation } from "./booking.Validation";

import { UserRoleEnum } from "@prisma/client";
import auth from "../../middlewares/auth";

const route = Router();

route.post(
  "/create",
  validateRequest(bookingValidation),
  bookingController.createBookingController
);

route.get(
  "/users",
  auth(UserRoleEnum.CUSTOMER),
  bookingController.getBookingForUsersController
);
route.get(
  "/owners",
  auth(UserRoleEnum.OWNER),
  bookingController.getBookingForOwnersController
);

route.get("/users/all", auth(), bookingController.getAllBookingForUsersController);

route.put("/cancel/:id", auth(), bookingController.cancelBookingController);

route.get("/single/:id", auth(), bookingController.getSingleBookingController)

export const bookingRoutes = route;
