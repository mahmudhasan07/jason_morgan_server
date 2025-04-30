import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { authValidation } from "./auth.validation";
import { AuthControllers } from "./auth.controller";
import auth from '../../middlewares/auth';
const router = express.Router();

router.post(
  '/login',
  validateRequest(authValidation.loginUser),
  AuthControllers.loginUser,
);


router.post(
  "/forgot-password",
  validateRequest(authValidation.forgotPassword),
  AuthControllers.forgotPassword
);

router.post(
  "/verify-otp",
  validateRequest(authValidation.verifyOtp),
  AuthControllers.verifyOtp
);

router.post(
  "/reset-password",
  validateRequest(authValidation.changePassword),
  AuthControllers.resetPassword
);

router.post('/resend-otp', AuthControllers.resendOtp);

router.post('/change-password', auth("ADMIN", "CUSTOMER", "OWNER"), AuthControllers.changePassword);
router.post("/social", AuthControllers.socialLoginController);

export const AuthRouters = router;
