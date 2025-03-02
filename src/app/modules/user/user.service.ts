import { User } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import prisma from '../../utils/prisma';
import ApiError from "../../errors/ApiError";
import httpStatus from "http-status";
import { stripe } from "../../utils/stripe";
import { generateToken } from "../../utils/generateToken";
import { Secret } from "jsonwebtoken";
import config from "../../../config";

interface UserWithOptionalPassword extends Omit<User, "password"> {
  password?: string;
}

const registerUserIntoDB = async (payload: any) => {
  const hashedPassword: string = await bcrypt.hash(payload.password, 12);


  const userData = {
    ...payload,
    password: hashedPassword,

  };

  const existingUser = await prisma.user.findUnique({
    where: {
      email: payload.email,
    },
  });

  if (existingUser) {
    throw new Error("User already exists with this email");
  }

  const result = await prisma.$transaction(async (transactionClient: any) => {
    // Create a Stripe customer
    const stripeCustomer = await stripe.customers.create({
      email: payload.email,
      name: payload.fullName || undefined,
      phone: payload.phone || undefined,
    });

    if (!stripeCustomer.id) {
      throw new Error("Failed to create a Stripe customer");
    }

    const user = await transactionClient.user.create({
      data: {
        ...userData,
        customerId: stripeCustomer.id,
      },
    });
    const accessToken = generateToken(
      {
        id: user.id,
        email: user.email as string,
        role: user.role,
      },
      config.jwt.access_secret as Secret,
      config.jwt.access_expires_in as string
    );

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      customerId: stripeCustomer.id,
      accessToken: accessToken,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  });

  return result;
};



export const UserServices = {
  registerUserIntoDB,

};
