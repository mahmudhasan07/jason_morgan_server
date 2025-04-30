import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import { adminService } from "./admin.Service";
import sendResponse from "../../utils/sendResponse";
import { paginationHelper } from "../../../helpers/paginationHelper";
import { UserRoleEnum } from "@prisma/client";

const allUsersController = catchAsync(async (req: Request, res: Response) => {

    const email = req.query.email;
    // console.log(email);

    const role = req.query.role?.toString().toUpperCase();
    const result = await adminService.userAllFormDB(email, role)
    const { data, limit, page, total, totalPage } = paginationHelper(result, req,)
    sendResponse(res, { statusCode: 200, success: true, message: "All users", data: data, meta: { page, limit, total, totalPage } })

})

const userDetailsController = catchAsync(async (req: Request, res: Response) => {

    const id = req.params.id;
    const result = await adminService.usersDetailsFormDB(id)

    sendResponse(res, { statusCode: 200, success: true, message: "User details", data: result })
})

const paymentDetailsController = catchAsync(async (req: Request, res: Response) => {
    const result = await adminService.paymentDetailsFormDB()
    const { data, limit, page, total, totalPage } = await paginationHelper(result, req,)
    sendResponse(res, { statusCode: 200, success: true, message: "Payment details", data: data, meta: { page, limit, total, totalPage } })
})

const dashboardController = catchAsync(async (req: Request, res: Response) => {
    const result = await adminService.dashboardInfoFormDB()
    sendResponse(res, { statusCode: 200, success: true, message: "Dashboard", data: result })
})

export const adminController = {
    allUsersController,
    userDetailsController,
    paymentDetailsController,
    dashboardController
}
