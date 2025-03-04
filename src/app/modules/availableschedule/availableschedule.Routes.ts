import { Router } from "express";
import { scheduleController } from "./availableschedule.Controller";

const route = Router()

route.get("/", scheduleController.availableScheduleController)


export const availableScheduleRoutes = route