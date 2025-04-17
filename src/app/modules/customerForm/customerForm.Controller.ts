import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import { customerFormService } from "./customerForm.Service";
import { decode } from "jsonwebtoken";
import sendResponse from "../../utils/sendResponse";
import { StatusCodes } from "http-status-codes";

const createCustomerController = catchAsync(async (req: Request, res: Response) => {
    const body = req.body
    const file = req.file
    const { id } = req.user

    const result = await customerFormService.createCustomerFormIntoDB(body, file, id)
    sendResponse(res, { statusCode: StatusCodes.CREATED, message: "Form created successfully", success: true, data: result })

})

const getMyServiceFromController = catchAsync(async (req: Request, res: Response) => {
    const id = req.params.id
    const result = await customerFormService.getMyServiceFromDB(id)
    sendResponse(res, { statusCode: StatusCodes.OK, message: "My Form", success: true, data: result })
})

export const customerFormController = { createCustomerController, getMyServiceFromController }