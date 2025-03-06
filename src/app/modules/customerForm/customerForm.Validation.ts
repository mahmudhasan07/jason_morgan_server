import { z } from "zod";

export const customerFormValidation = z.object({
    bookingId: z.string().nonempty("booking id required"),
    firstName: z.string().nonempty("firstName required"),
    lastName: z.string().min(1, "Last name is required"),
    email: z.string().email("Invalid email format"),
    phone: z.string().min(1, "Phone number is required"),
    address: z.string().min(1, "Address is required"),
    city: z.string().min(1, "City is required"),
    state: z.string().min(1, "State is required"),
    postalCode: z.number().int().positive("Postal code must be a positive integer"),
    medicalHistory: z.array(z.string()).optional(),
})