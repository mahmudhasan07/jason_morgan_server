import { z } from "zod";

const createServiceValidation = z.object({
    name: z.string().nonempty("Name is required"),
    description: z.string().nonempty("Description is required"),
    price: z.number().positive("Price must be positive"),
    discountPrice: z.number().optional(),

})

const updateServiceValidation = z.object({
    name: z.string().nonempty("Name is required").optional(),
    description: z.string().nonempty("Description is required").optional(),
    price: z.number().positive("Price must be positive").optional(),
    discountPrice: z.number().optional(),
})

export const serviceValidation ={ createServiceValidation, updateServiceValidation}