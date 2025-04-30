import httpStatus from "http-status";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { AuthServices } from "./auth.service";
import { Request, Response } from "express";


const loginUser = catchAsync(async (req: Request, res: Response) => {
  const result = await AuthServices.loginUserFromDB(req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "User logged in successfully",
    data: result,
  });
});



const forgotPassword = catchAsync(async (req: Request, res: Response) => {
  const result = await AuthServices.forgotPassword(req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "OTP sent successfully",
    data: result,
  });
});

const verifyOtp = catchAsync(async (req: Request, res: Response) => {
  const email = req.body.email;
  const otp = req.body.otp;
  const result = await AuthServices.verifyOtp({ email, otp });

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "OTP verified successfully",
    data: result,
  });
});

const resendOtp = catchAsync(async (req: Request, res: Response) => {
  const email = req.body.email;

  const result = await AuthServices.resendOtp(email);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "OTP resent successfully",
    data: result,
  });
});

const resetPassword = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;
  const result = await AuthServices.resetPassword(payload);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Password changed successfully",
    data: result,
  });
});

const changePassword = catchAsync(async (req, res) => {
  const userId = req.user.id
  console.log('reset password controller hit... userId: ', userId);

  const { oldPassword, newPassword } = req.body

  const result = await AuthServices.changePassword(userId, oldPassword, newPassword);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'password reset successfully',
    data: result,
  });
});


const socialLoginController = catchAsync(async (req: Request, res: Response) => {
  const body = req.body;
  const result = await AuthServices.socialLogin(body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "User logged in successfully",
    data: result,
  });
})



export const AuthControllers = {
  loginUser,
  forgotPassword,
  verifyOtp,
  changePassword,
  resendOtp,
  resetPassword,
  socialLoginController
};
