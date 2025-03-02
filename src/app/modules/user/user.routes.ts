import express from "express";
import auth from "../../middlewares/auth";
import { UserControllers } from "./user.controller";
const router = express.Router();

router.post("/register", UserControllers.registerUser);






export const UserRouters = router;
