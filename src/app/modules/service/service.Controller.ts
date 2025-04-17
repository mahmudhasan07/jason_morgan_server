import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import { serviceService } from "./service.Service";
import sendResponse from "../../utils/sendResponse";
import { StatusCodes } from "http-status-codes";
import { decode } from "jsonwebtoken";

const addServiceController = catchAsync(async (req: Request, res: Response) => {
    const file = req.file as any;
    const data = req.body;
    const token = req.headers.authorization as string;
    const { id } = decode(token) as any;
    const result = await serviceService.createServiceIntoDB(file, data, id);
    sendResponse(res, { statusCode: StatusCodes.CREATED, message: "Service added successfully", data: result });
})

const getAllServiceController = catchAsync(async (req: Request, res: Response) => {

    const offer = req.query.offer as string;

    const result = await serviceService.getServiceFromDB(offer);
    sendResponse(res, { statusCode: StatusCodes.OK, message: "All services", data: result });
})

const getSingleServiceController = catchAsync(async (req: Request, res: Response) => {
    const id = req.params.id;
    const result = await serviceService.getSingleServiceFromDB(id);
    sendResponse(res, { statusCode: StatusCodes.OK, message: "Single service", data: result });
})

const getServiceSearchController = catchAsync(async (req: Request, res: Response) => {
    const service = req?.query?.service as string

    const result = await serviceService.getSearchServiceFromDB(service)
    sendResponse(res, { statusCode: StatusCodes.OK, message: "Service services", data: result });
})

const updateServiceController = catchAsync(async (req: Request, res: Response) => {
    const file = req.file as any;
    const data = req.body;
    const id = req.params.id;
    const result = await serviceService.updateServiceIntoDB(file, data, id);
    sendResponse(res, { statusCode: StatusCodes.OK, message: "Service updated successfully", data: result });
})

const deleteServiceController = catchAsync(async (req: Request, res: Response) => {
    const id = req.params.id;
    const result = await serviceService.deleteServiceFromDB(id);
    sendResponse(res, { statusCode: StatusCodes.OK, message: "Service deleted successfully", data: result });
})

const getMyServiceController = catchAsync(async (req: Request, res: Response) => {
    const token = req.headers.authorization as string;
    const { id } = decode(token) as any;
    const result = await serviceService.getMyServiceFromDB(id);
    sendResponse(res, { statusCode: StatusCodes.OK, message: "My services", data: result });
})

const getServiceByBusinessIdController = catchAsync(async (req: Request, res: Response) => {
    const id = req.params.id;
    const result = await serviceService.getServiceByBusinessId(id);
    sendResponse(res, { statusCode: StatusCodes.OK, message: "My services", data: result });
})


const getOfferServiceController = catchAsync(async (req: Request, res: Response) => {

    const result = await serviceService.getOfferServiceFromDB();
    sendResponse(res, { statusCode: StatusCodes.OK, message: "All offers", data: result });
})


const getOwnerOfferServiceController = catchAsync(async (req: Request, res: Response) => {

    const { id } = req.user
    const result = await serviceService.getOwnerOfferServiceFromDB(id);
    sendResponse(res, { statusCode: StatusCodes.OK, message: "All offers", data: result });
})

export const serviceController = { addServiceController, getAllServiceController, getSingleServiceController, updateServiceController, deleteServiceController, getMyServiceController, getServiceSearchController, getServiceByBusinessIdController, getOfferServiceController, getOwnerOfferServiceController };

