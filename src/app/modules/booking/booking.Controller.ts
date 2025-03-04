import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import { bookingService } from "./booking.Service";
import sendResponse from "../../utils/sendResponse";
import { StatusCodes } from "http-status-codes";


const createBookingController = catchAsync(async (req: Request, res: Response) => {
    const body = req.body
    const result = await bookingService.createBookingIntoDB(body)
    sendResponse(res, { statusCode: StatusCodes.CREATED, success: true, message: "Booking successfully created", data: result })

})

export const bookingController = { createBookingController }