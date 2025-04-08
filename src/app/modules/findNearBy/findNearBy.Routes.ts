import { Router } from "express";
import { findNearByController } from "./findNearBy.Controller";

const route = Router()

route.get("/", findNearByController.findNearBy)


export const findNearByRoutes = route