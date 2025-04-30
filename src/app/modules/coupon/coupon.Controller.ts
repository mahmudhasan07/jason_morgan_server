import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import { couponService } from "./coupon.Service";
import sendResponse from "../../utils/sendResponse";
import { StatusCodes } from "http-status-codes";

const createCouponController = catchAsync(async (req: Request, res: Response) => {
    const data = req.body;
    const result = await couponService.createCouponIntoDB(data);
    sendResponse(res, { statusCode: StatusCodes.CREATED, message: "Coupon added successfully", data: result });
})

const checkCouponController = catchAsync(async (req: Request, res: Response) => {
    const code = req.query.code as string;
    const result = await couponService.checkCouponValidity(code);
    sendResponse(res, { statusCode: StatusCodes.OK, message: "Coupon added successfully", data: result });
})


const deleteCouponController = catchAsync(async (req: Request, res: Response) => {
    const id = req.params.id;
    const result = await couponService.deleteCouponFromDB(id);
    sendResponse(res, { statusCode: StatusCodes.OK, message: "Coupon deleted successfully", data: result });
})


export const couponController = { createCouponController, checkCouponController, deleteCouponController }