import { StatusCodes } from "http-status-codes";
import catchAsync from "../../utils/catchAsync";
import { scheduleService } from "./availableschedule.Service";
import sendResponse from "../../utils/sendResponse";

const availableScheduleController = catchAsync(async (req, res) => {

    const id = req.query.businessId as string;
    const date = req.query.date as string;
    const data = { id, date }
    const result = await scheduleService.availableScheduleService(data);
    sendResponse(res, { statusCode: StatusCodes.OK, message: "Schedule added successfully", data: result });
})

export const scheduleController = { availableScheduleController };


