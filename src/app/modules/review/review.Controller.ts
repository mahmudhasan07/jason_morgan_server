import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import { reviewService } from "./review.Service";
import { send } from "process";
import sendResponse from "../../utils/sendResponse";
import { StatusCodes } from "http-status-codes";

const createReviewController = catchAsync(async (req: Request, res: Response) => {
    const body = req.body
    const id = req.user.id
    const result = await reviewService.createReviewIntoDB(body, id)
    sendResponse(res, { statusCode: StatusCodes.CREATED, success: true, message: "Review successfully created", data: result })
})

export const reviewController = { createReviewController }