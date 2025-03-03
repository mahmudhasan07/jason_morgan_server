import z from "zod";
import { UserStatus } from "./user.constant";
const registerUser = z.object({
  body: z.object({
    phone: z.string({
      required_error: "Phone is required!",
    }),
    email: z
      .string({
        required_error: "Email is required!",
      })
      .email({
        message: "Invalid email format!",
      }),
    password: z.string({
      required_error: "Password is required!",
    }),
  }),
});

const updateProfileSchema = z.object({
  body: z.object({
    age: z
      .number()
      .int({
        message: "Age must be an integer!",
      })
      .optional(),
    bio: z
      .string({
        required_error: "Bio is required!",
      })
      .optional(),
    lastDonationDate: z
      .string({
        required_error: "Last donation date is required!",
      })
      .optional(),
  }),
});

const userStatusSchema = z.object({
  body: z.object({
    status: z
      .enum([...UserStatus] as [string, ...string[]], {
        message: "Invalid status. Must be one of: " + Object.values(UserStatus).join(", "),
      })
  }),
});

export const UserValidations = {
  registerUser,
  updateProfileSchema,
  userStatusSchema,
};
