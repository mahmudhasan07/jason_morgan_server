import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import { decode } from "jsonwebtoken";
import { businessProfileService } from "./businessProfile.Service";
import sendResponse from "../../utils/sendResponse";
import { StatusCodes } from "http-status-codes";

const createBusinessProfileController = catchAsync(async (req: Request, res: Response) => {
    const body = req.body;
    const { id } = req.user
    const file = req.file
    const result = await businessProfileService.createBusinessProfile(body, id, file);
    sendResponse(res, { statusCode: StatusCodes.CREATED, message: "Business Profile created successfully", data: result });
})

const getBusinessProfileController = catchAsync(async (req: Request, res: Response) => {
    const rate = req.query.rate as string
    const result = await businessProfileService.getBusinessProfile(rate);
    sendResponse(res, { statusCode: StatusCodes.OK, message: "All Business Profiles", data: result });
})

const getMyBusinessProfileController = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.user
    const result = await businessProfileService.getMyBusinessProfileFromDB(id);
    sendResponse(res, { statusCode: StatusCodes.OK, message: "My Business Profile", data: result });
})

const getSingleBusinessProfileController = catchAsync(async (req: Request, res: Response) => {
    const id = req.params.id;
    
    const result = await businessProfileService.getSingleBusinessProfile(id);
    sendResponse(res, { statusCode: StatusCodes.OK, message: "Single Business Profile", data: result });
})

const updateBusinessProfileController = catchAsync(async (req: Request, res: Response) => {
    const body = req.body;
    const id = req.params.id;
    const file = req.file as any;
    const result = await businessProfileService.updateBusinessProfile(body, id, file);
    sendResponse(res, { statusCode: StatusCodes.OK, message: "Business Profile updated successfully", data: result });
})

const deleteBusinessProfileController = catchAsync(async (req: Request, res: Response) => {
    const id = req.params.id;
    const result = await businessProfileService.deleteBusinessProfile(id);
    sendResponse(res, { statusCode: StatusCodes.OK, message: "Business Profile deleted successfully", data: result });
})

export const businessProfileController = { createBusinessProfileController, getBusinessProfileController, getSingleBusinessProfileController, updateBusinessProfileController, deleteBusinessProfileController , getMyBusinessProfileController};