import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import { bookingService } from "./booking.Service";
import sendResponse from "../../utils/sendResponse";
import { StatusCodes } from "http-status-codes";
import { decode } from "jsonwebtoken";


const createBookingController = catchAsync(async (req: Request, res: Response) => {
    const body = req.body
    const token = req.headers.authorization as string;
    const { id } = decode(token) as any;

    const result = await bookingService.createBookingIntoDB(body, id)
    sendResponse(res, { statusCode: StatusCodes.CREATED, success: true, message: "Booking successfully created", data: result })
})

const getBookingForUsersController = catchAsync(async (req: Request, res: Response) => {
    const token = req.headers.authorization as any
    const { id } = decode(token) as { id: string }
    const result = await bookingService.getAllBookingForUser(id)
    sendResponse(res, { statusCode: StatusCodes.OK, success: true, message: "All Booking", data: result })
})
const getBookingForOwnersController = catchAsync(async (req: Request, res: Response) => {
    const token = req.headers.authorization as any
    const { id } = decode(token) as { id: string }
    const result = await bookingService.getAllBookingForUser(id)
    sendResponse(res, { statusCode: StatusCodes.OK, success: true, message: "All Booking", data: result })
})

export const bookingController = { createBookingController, getBookingForUsersController, getBookingForOwnersController }