import express from "express";
import { AuthRouters } from "../modules/auth/auth.routes";
import { UserRouters } from "../modules/user/user.routes";
import { serviceRoutes } from "../modules/addService/addService.Routes";
import { businessProfileRoutes } from "../modules/businessProfile/businessProfile.Routes";
import { availableScheduleRoutes } from "../modules/availableschedule/availableschedule.Routes";
import { bookingRoutes } from "../modules/booking/booking.Routes";
import { customerFormRoutes } from "../modules/customerForm/customerForm.Routes";

const router = express.Router();

const moduleRoutes = [
  {
    path: "/auth",
    route: AuthRouters,
  },
  {
    path: "/users",
    route: UserRouters,
  },
  {
    path: "/service",
    route: serviceRoutes,
  },
  {
    path: "/business-profile",
    route: businessProfileRoutes,
  },
  {
    path: "/available-schedule",
    route: availableScheduleRoutes,
  },
  {
    path: "/booking",
    route: bookingRoutes,
  },
  {
    path: "/customer-form",
    route: customerFormRoutes,
  },
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
