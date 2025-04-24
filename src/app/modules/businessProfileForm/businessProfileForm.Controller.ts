import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import { businessProfileFormService } from "./businessProfileForm.Service";
import { StatusCodes } from "http-status-codes";
import sendResponse from "../../utils/sendResponse";

const createBusinessProfileFormController = catchAsync(async (req: Request, res: Response) => {
    const body = req.body;
    const { id } = req.user
    const result = await businessProfileFormService.businessProfileFormServiceIntoDB(body, id);
    sendResponse(res, { statusCode: StatusCodes.CREATED, message: "Business Profile Form created successfully", data: result });
})


const getBusinessProfileFormController = catchAsync(async (req: Request, res: Response) => {

    const id = req.params.id

    const result = await businessProfileFormService.getBusinessProfileFormFromDB(id);
    sendResponse(res, { statusCode: StatusCodes.OK, message: "All Business Profile Forms", data: result });
})


export const businessProfileFormController = { createBusinessProfileFormController, getBusinessProfileFormController }