import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { touchService } from "./touch.Service";

const touchCreateController = catchAsync(async (req: Request, res: Response) => {

    const body = req.body;
    const result = await touchService.touchServiceIntoDB(body);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Touch successfully",
        data: result,
    });
});

const touchFormController = catchAsync(async (req: Request, res: Response) => {

    const result = await touchService.touchServiceFormDB();

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Touch successfully",
        data: result,
    });
});

export const touchController = {
    touchCreateController,
    touchFormController
}