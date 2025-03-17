import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import { findNearByService } from "./findNearBy.Service";
import sendResponse from "../../utils/sendResponse";
import { StatusCodes } from "http-status-codes";
import { parse } from "path";

const findNearBy = catchAsync(async (req: Request, res: Response) => {

    const myLat = parseFloat(req.query.myLat as string);
    const myLng = parseFloat(req.query.myLon as string);

    const result = await findNearByService.findNearByServiceInDB(myLat, myLng);
    sendResponse(res, { statusCode: StatusCodes.OK, message: "All Business Profiles", data: result });

})

export const findNearByController = { findNearBy }
