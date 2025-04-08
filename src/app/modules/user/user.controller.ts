import httpStatus from "http-status";
import { UserServices } from "./user.service";
import sendResponse from "../../utils/sendResponse";
import catchAsync from "../../utils/catchAsync";
import { Request, response, Response } from "express";
import pickValidFields from "../../utils/pickValidFields";
import { homedir } from "os";
import { StatusCodes } from "http-status-codes";

const registerUser = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;
  const result = await UserServices.registerUserIntoDB(payload);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    message: "Please check your email to verify your account",
    data: result,
  });
});

const getAllUsers = catchAsync(async (req: Request, res: Response) => {
  
  const options = pickValidFields(req.query, [
    "limit",
    "page",
    "skip",
    "search",
  ]);

  const result = await UserServices.getAllUsersFromDB(options);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'Users Retrieve successfully',
    data: result,
  });
});

const getMyProfile = catchAsync(async (req: Request, res: Response) => {
  const id = req.user.id;
  console.log(id, "id asse");
  
  const result = await UserServices.getMyProfileFromDB(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'Profile retrieved successfully',
    data: result,
  });
});

const getSpecificUser = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await UserServices.getSpecificUserFromDB(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'User details retrieved successfully',
    data: result,
  });
});

const updateMyProfile = catchAsync(async (req: Request, res: Response) => {
  const id = req.user.id;
  const payload = req.body.bodyData;
  const file = req.file as any;
  const result = await UserServices.updateMyProfileIntoDB(id, payload, file, req.protocol, req.header("host"));
  homedir
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'User profile updated successfully',
    data: result,
  });
});


const updateUserStatus = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  const result = await UserServices.updateUserStatusIntoDB(id, status);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'Status updated successfully',
    data: result,
  });
});

const updateLocationController = catchAsync(async (req: Request, res: Response) => {

  const latitude = req.query?.latitude as any
  const longitude = req.query?.longitude as any
  const id = req.user.id
  const result = await UserServices.updateLocationIntoDB({ latitude, longitude, id })
  sendResponse(res, { statusCode: StatusCodes.OK, message: "Location updated successfully", data: result });

})


export const UserControllers = {
  registerUser,
  getAllUsers,
  getMyProfile,
  getSpecificUser,
  updateUserStatus,
  updateMyProfile,
  updateLocationController
};
