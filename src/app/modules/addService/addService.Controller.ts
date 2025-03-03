import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import { serviceService } from "./addService.Service";

const addServiceController = catchAsync(async (req: Request, res: Response) => {
    
    const result = await serviceService.createServiceIntoDB(req);
})

