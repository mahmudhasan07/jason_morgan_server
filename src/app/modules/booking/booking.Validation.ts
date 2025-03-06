import { z } from "zod";

export const bookingValidation = z.object({
    serviceId: z.string().nonempty("serviceId is required"),
    bookingDate: z.string(),
    bookingTime: z.string(),
})