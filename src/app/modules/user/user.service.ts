import { UserStatus } from "@prisma/client";
import * as bcrypt from "bcrypt";
import prisma from "../../utils/prisma";
import ApiError from "../../errors/ApiError";
import httpStatus from "http-status";
import { stripe } from "../../utils/stripe";
import { generateToken } from "../../utils/generateToken";
import { Secret } from "jsonwebtoken";
import config from "../../../config";
import { IPaginationOptions } from "../../interface/pagination.type";
import { paginationHelper } from "../../../helpers/paginationHelper";
import fs from "fs";
import path from "path";

const registerUserIntoDB = async (payload: any) => {
  const hashedPassword: string = await bcrypt.hash(payload.password, 12);
  const userData = {
    ...payload,
    password: hashedPassword,
  };

  const existingUser = await prisma.user.findUnique({
    where: {
      email: payload.email.trim(),
    },
  });

  if (existingUser) {
    throw new ApiError(httpStatus.CONFLICT, "User already exists");
  }

  const result = await prisma.$transaction(async (transactionClient: any) => {
    // Create a Stripe customer
    const stripeCustomer = await stripe.customers.create({
      email: payload.email.trim(),
      name: payload.fullName || undefined,
      phone: payload.phone || undefined,
    });

    if (!stripeCustomer.id) {
      throw new ApiError(
        httpStatus.EXPECTATION_FAILED,
        "Failed to create a Stripe customer"
      );
    }

    const user = await transactionClient.user.create({
      data: {
        ...userData,
        email: payload.email.trim(),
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
      role: user.role,
      customerId: stripeCustomer.id,
      accessToken: accessToken,
      createdAt: user.createdAt,
    };
  });

  return result;
};

const getAllUsersFromDB = async (
  options: IPaginationOptions & { search?: string }
) => {
  const { page, limit, skip } = paginationHelper.calculatePagination(options);

  const searchFilter: any = options?.search
    ? {
      name: {
        contains: options.search, // Case-insensitive search
        mode: "insensitive",
      },
    }
    : {};

  const [result, total] = await prisma.$transaction([
    prisma.user.findMany({
      skip,
      take: limit,
      where: {
        role: {
          not: "SUPERADMIN",
        },
        ...searchFilter,
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        name: true,
        role: true,
        email: true,
        image: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    prisma.user.count({
      where: {
        role: {
          not: "SUPERADMIN",
        },
        ...searchFilter,
      },
    }),
  ]);

  return {
    meta: {
      page,
      limit,
      total,
      totalPage: Math.ceil(total / limit),
    },
    data: result,
  };
};

const getMyProfileFromDB = async (id: string) => {
  const Profile = await prisma.user.findUniqueOrThrow({
    where: {
      id: id,
    },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return Profile;
};

const getSpecificUserFromDB = async (id: string) => {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id },
    select: {
      id: true,
      name: true,
      role: true,
      email: true,
      image: true,
      status: true,
      createdAt: true,
      accountId: true,
      customerId: true,
    },
  });

  return user;
};

const updateMyProfileIntoDB = async (
  id: string,
  payload: any,
  file: any,
  protocol: string,
  host: any
) => {
  if (!id) {
    throw new ApiError(httpStatus.BAD_REQUEST, "User ID is required");
  }

  // Check if user exists
  const existingUser = await prisma.user.findUnique({
    where: { id },
  });

  if (!existingUser) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  // Check if there is an existing image and delete it from the file system
  if (existingUser.image) {
    const filename = existingUser.image.split("/uploads/")[1]; // Extract the filename from the URL (this part should match the file path)
    const imagePath = path.join(process.cwd(), "uploads", filename);

    try {
      // Check if the image exists on the file system
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath); // Remove the existing image file from the server
        console.log("Deleted the existing image:", imagePath);
      } else {
        console.log("Image not found, skipping deletion.");
      }
    } catch (err) {
      console.error("Error deleting existing image:", err);
    }
  }
  // Prepare the updated data object
  const updatedData = {
    ...payload,
    image: file
      ? `${protocol}://${host}/uploads/${file.filename}`
      : existingUser.image, // Update the image if provided
  };

  const result = await prisma.user.update({
    where: {
      id: id,
    },
    data: updatedData,
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  return result;
};

const updateUserStatusIntoDB = async (id: string, status: UserStatus) => {
  if (!id) {
    throw new ApiError(httpStatus.BAD_REQUEST, "User ID is required");
  }

  // Check if user exists
  const existingUser = await prisma.user.findUnique({
    where: { id },
  });

  if (!existingUser) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  const result = await prisma.user.update({
    where: {
      id: id,
    },
    data: {
      status: status,
    },
  });
  return result;
};


const updateLocationIntoDB = async (payload: { latitude: string, longitude: string, id: string }) => {

  const { latitude, longitude, id } = payload;

  const result = await prisma.user.update({
    where: {
      id
    },
    data: {
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude)
    },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      latitude: true,
      longitude: true,
      role: true,
      createdAt: true,
      updatedAt: true
    }
  })

  return result

}


export const UserServices = {
  registerUserIntoDB,
  getAllUsersFromDB,
  getMyProfileFromDB,
  getSpecificUserFromDB,
  updateUserStatusIntoDB,
  updateMyProfileIntoDB,
  updateLocationIntoDB
};
