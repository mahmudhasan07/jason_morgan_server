import httpStatus from "http-status";
import { UserServices } from "./user.service";
import sendResponse from "../../utils/sendResponse";
import catchAsync from "../../utils/catchAsync";
import { Request, Response } from "express";

const registerUser = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;
  const result = await UserServices.registerUserIntoDB(payload);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    message: "User registered successfully",
    data: result,
  });
});



export const UserControllers = {
  registerUser,
};
