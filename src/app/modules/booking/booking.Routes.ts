import { Router } from "express";
import { bookingController } from "./booking.Controller";
import validateRequest from "../../middlewares/validateRequest";
import { bookingValidation } from "./booking.Validation";

const route = Router()

route.post("/create", validateRequest(bookingValidation), bookingController.createBookingController)

route.get("/users", bookingController.getBookingForUsersController)
route.get("/owners", bookingController.getBookingForOwnersController)

export const bookingRoutes = route