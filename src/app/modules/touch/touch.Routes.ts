import { Router } from "express";
import { touchController } from "./touch.Controller";

const route = Router()

route.post("/create", touchController.touchCreateController)
route.get("/", touchController.touchFormController)


export const touchRoutes = route