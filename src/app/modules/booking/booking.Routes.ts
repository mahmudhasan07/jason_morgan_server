import { Router } from "express";
import { bookingController } from "./booking.Controller";

const route = Router()

route.post("/create", bookingController.createBookingController)

export const bookingRoutes = route