import express from "express";
import { AuthRouters } from "../modules/auth/auth.routes";
import { UserRouters } from "../modules/user/user.routes";
import { serviceRoutes } from "../modules/service/service.Routes";
import { businessProfileRoutes } from "../modules/businessProfile/businessProfile.Routes";
import { availableScheduleRoutes } from "../modules/availableschedule/availableschedule.Routes";
import { bookingRoutes } from "../modules/booking/booking.Routes";
import { customerFormRoutes } from "../modules/customerForm/customerForm.Routes";
import { reviewRoutes } from "../modules/review/review.Routes";
import { adminRoutes } from "../modules/admin/admin.Routes";
import { findNearByRoutes } from "../modules/findNearBy/findNearBy.Routes";
import { couponRoutes } from "../modules/coupon/coupon.Routes";
import { NotificationsRouters } from "../modules/notifications/notification.routes";
import { PaymentRouters } from "../modules/payment/payment.routes";
import { businessProfileFormRoutes } from "../modules/businessProfileForm/businessProfileForm.Routes";
import { touchRoutes } from "../modules/touch/touch.Routes";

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
  {
    path: "/review",
    route: reviewRoutes,
  },
  {
    path: "/admin",
    route: adminRoutes,
  },
  {
    path: "/find-near-by",
    route: findNearByRoutes,
  },
  {
    path: "/coupon",
    route: couponRoutes,
  },
  {
    path: "/notifications",
    route: NotificationsRouters,
  },
  {
    path: "/payment",
    route: PaymentRouters,
  },
  {
    path: "/touch",
    route: touchRoutes,
  },
  {
    path: "/business-profile-from",
    route: businessProfileFormRoutes,
  },
  
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
