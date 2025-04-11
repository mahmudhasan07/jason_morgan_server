import { z } from "zod";

const businessProfileValidation = z.object({
    businessName: z.string().nonempty("Business Name is required"),
    businessAddress: z.string().nonempty("Business Description is required"),
    details: z.string().nonempty("Business Description is required"),
    startDay: z.string().nonempty("Start Date is required"),
    endDay: z.string().nonempty("End Date is required"),
    startTime: z.string().nonempty("Start Time is required"),
    endTime: z.string().nonempty("End Time is required"),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
})

export default businessProfileValidation;