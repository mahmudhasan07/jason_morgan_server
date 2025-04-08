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
import sentEmailUtility from "../../utils/sentEmailUtility";


const otpFn = async (payload: any) => {
  const OTP_EXPIRY_TIME = 5 * 60 * 1000; // OTP valid for 5 minutes
  const expiry = new Date(Date.now() + OTP_EXPIRY_TIME);

  // Generate OTP
  const otp = Math.floor(100000 + Math.random() * 900000); // 6-digit OTP

  // Email subject and plain text
  const emailSubject = "OTP Verification";
  const emailText = `Your OTP is: ${otp}`;

  // HTML email content
  const emailHTML = `<!DOCTYPE html>
  <html lang="en">
  <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>OTP Verification</title>
  </head>
  <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f6f9fc; margin: 0; padding: 0; line-height: 1.6;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);">
          <div style="background-color: #FF7600; background-image: linear-gradient(135deg, #FF7600, #45a049); padding: 30px 20px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);">OTP Verification</h1>
          </div>
          <div style="padding: 20px 12px; text-align: center;">
              <p style="font-size: 18px; color: #333333; margin-bottom: 10px;">Hello,</p>
              <p style="font-size: 18px; color: #333333; margin-bottom: 20px;">Your OTP for verifying your account is:</p>
              <p style="font-size: 36px; font-weight: bold; color: #FF7600; margin: 20px 0; padding: 10px 20px; background-color: #f0f8f0; border-radius: 8px; display: inline-block; letter-spacing: 5px;">${otp}</p>
              <p style="font-size: 16px; color: #555555; margin-bottom: 20px; max-width: 400px; margin-left: auto; margin-right: auto;">Please enter this OTP to complete the verification process. This OTP is valid for 5 minutes.</p>
              <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e0e0e0;">
                  <p style="font-size: 14px; color: #888888; margin-bottom: 4px;">Thank you for choosing our service!</p>
                  <p style="font-size: 14px; color: #888888; margin-bottom: 0;">If you didn't request this OTP, please ignore this email.</p>
              </div>
          </div>
          <div style="background-color: #f9f9f9; padding: 10px; text-align: center; font-size: 12px; color: #999999;">
              <p style="margin: 0;">© 2023 Your Company Name. All rights reserved.</p>
          </div>
      </div>
  </body>
  </html>`;

  // Send email with plain text and HTML
  await sentEmailUtility(payload.email, emailSubject, emailText, emailHTML);

  await prisma.otp.upsert({
    where: {
      email: payload.email
    },
    update: {
      otp: otp,
      expiry: expiry
    },
    create: {
      otp: otp,
      email: payload.email,
      expiry: expiry,
    },
  })

}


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


  if (existingUser?.status == UserStatus.ACTIVATE) {
    throw new ApiError(httpStatus.CONFLICT, "User already exists");
  }
  if (existingUser?.status == UserStatus.INACTIVATE) {
    return await otpFn(payload);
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

  await otpFn(payload);

  return result;
};

const getAllUsersFromDB = async (
  options: IPaginationOptions & { search?: string }
) => {
  // const { page, limit } = paginationHelper(options, req);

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
      total,
      // totalPage: Math.ceil(total / limit),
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
