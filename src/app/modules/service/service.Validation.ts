import { z } from "zod";

const serviceValidation = z.object({
    name: z.string().nonempty("Name is required"),
    description: z.string().nonempty("Description is required"),
    price: z.number().positive("Price must be positive"),
    discountPrice: z.number().positive().optional(),

})

export default serviceValidation;