import * as bcrypt from "bcrypt";
import httpStatus from "http-status";
import { Secret } from "jsonwebtoken";
import config from "../../../config";
import AppError from "../../errors/ApiError";
import { generateToken, otpToken } from "../../utils/generateToken";
import prisma from "../../utils/prisma";
import ApiError from "../../errors/ApiError";
import sentEmailUtility from "../../utils/sentEmailUtility";
import jwt from "jsonwebtoken";
import sendOtpEmail from "./auth.utils";
import { jwtHelpers } from "../../helpers/jwtHelpers";
import { UserRoleEnum } from "@prisma/client";
import { stripe } from "../../utils/stripe";

const loginUserFromDB = async (payload: {
  email: string;
  password: string;
  fcmToken?: string;
}) => {
  // Find the user by email
  const userData = await prisma.user.findUnique({
    where: {
      email: payload.email.trim(),
    },
  });

  // Check if the user Exists
  if (!userData) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  // Check if the user is Blocked
  if (userData.status === "BLOCKED") {
    throw new AppError(httpStatus.FORBIDDEN, "Your account is blocked");
  }

  if (userData.status === "INACTIVATE") {
    throw new AppError(httpStatus.FORBIDDEN, "Your account is inactive");
  }

  // Check if the user is deleted
  if (userData.isDeleted === true) {
    throw new ApiError(httpStatus.BAD_REQUEST, "This user is deleted!");
  }


  // Check if the password is correct
  const isCorrectPassword = await bcrypt.compare(
    payload.password,
    userData.password as string
  );

  if (!isCorrectPassword) {
    throw new AppError(httpStatus.BAD_REQUEST, "Password incorrect");
  }

  if (payload.fcmToken) {
    await prisma.user.update({
      where: { id: userData.id },
      data: { fcmToken: payload.fcmToken },
    });
  }

  const details = { id: userData.id, email: userData.email, role: userData.role };
  // Generate an access token
  const accessToken = jwtHelpers.generateToken(details, { expiresIn: "24 hr" })

  // Return user details and access token
  return {
    id: userData.id,
    name: userData.name,
    email: userData.email,
    role: userData.role,
    customerId: userData.customerId,
    image: userData?.image,
    status: userData.status,
    accessToken: accessToken,
  };
};

const forgotPassword = async (payload: { email: string }) => {
  // Check if the user exists
  const userData = await prisma.user.findUnique({
    where: { email: payload.email },
  });

  if (!userData) {
    throw new ApiError(httpStatus.BAD_REQUEST, "User not found");
  }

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

  // Check if OTP already exists for the user
  const existingOtp = await prisma.otp.findFirst({
    where: { email: payload.email },
  });

  if (existingOtp) {
    // Update existing OTP
    await prisma.otp.update({
      where: {
        id: existingOtp.id,
      },
      data: {
        otp,
        expiry,
      },
    });
  } else {
    // Create a new OTP entry
    await prisma.otp.create({
      data: {
        email: payload.email,
        otp,
        expiry,
      },
    });
  }


};




const verifyOtp = async (payload: { email: string; otp: number }) => {
  // Check if the user exists
  const userData = await prisma.user.findUniqueOrThrow({
    where: {
      email: payload.email,
    },
  });

  if (!userData) {
    throw new ApiError(httpStatus.BAD_REQUEST, "User not found");
  }

  // Check if the OTP is valid
  const otpData = await prisma.otp.findFirst({
    where: {
      email: payload.email,
    },
  });

  const storedOtp = await prisma.otp.findUnique({
    where: { email: payload.email },
  });

  if (!otpData || otpData.otp !== payload.otp) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Invalid OTP");
  }
  // Check if the OTP is expired
  if (new Date() > (storedOtp?.expiry! ?? null)) {
    throw new ApiError(
      httpStatus.EXPECTATION_FAILED,
      "OTP has expired. Please request a new one."
    );
  }



  const token = otpToken(
    {
      userId: userData.id,
    },
    config.jwt.access_secret as Secret,
    config.jwt.access_expires_in as string
  );

  if (
    storedOtp &&
    storedOtp.otp === payload.otp &&
    storedOtp.email === payload.email
  ) {
    await prisma.otp.delete({
      where: { email: payload.email },
    });
  }

  await prisma.user.update({
    where: { email: payload.email },
    data: { status: "ACTIVATE" },
  });

  return { token };
};





const resetPassword = async (payload: any) => {
  console.log(parseInt(config.bcrypt_salt_rounds as any));

  const decodedToken: any = jwt.verify(
    payload.token,
    config.jwt.access_secret as Secret
  );
  const userId = decodedToken.userId;

  if (!userId) {
    throw new Error("Invalid token: userId is missing.");
  }

  const userData = await prisma.user.findUniqueOrThrow({
    where: {
      id: userId,
      status: "ACTIVATE",
    },
  });

  const hashedPassword: string = await bcrypt.hash(
    payload.newPassword,
    parseInt(config.bcrypt_salt_rounds as any)
  );

  await prisma.user.update({
    where: { id: userData.id },
    data: { password: hashedPassword },
  });
};

const resendOtp = async (email: string) => {
  // Check if user exists
  const user = await prisma.user.findUnique({
    where: { email },
  });

  // If user does not exist, throw an error
  if (!user) {
    throw new ApiError(httpStatus.BAD_REQUEST, "User not found");
  }

  // Generate new OTP
  const newOtp = Math.floor(100000 + Math.random() * 900000); // 6-digit OTP
  const expiryTime = new Date();
  expiryTime.setMinutes(expiryTime.getMinutes() + 5); // OTP valid for 5 minutes

  // Delete any existing OTP for this user
  await prisma.otp.deleteMany({
    where: { email },
  });

  // Save new OTP in the database
  await prisma.otp.create({
    data: {
      email,
      otp: newOtp,
      expiry: expiryTime,
    },
  });

  // Send OTP via email (you can use nodemailer or any other service)
  await sendOtpEmail(email, newOtp);

  return;
};
const changePassword = async (userId: string, oldPassword: string, newPassword: string) => {
  console.log("Reset password called", userId, oldPassword, newPassword);

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { password: true },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found!");
  }
  if (!user.password) {
    throw new ApiError(httpStatus.NOT_FOUND, "User password not found!");
  }

  const isMatch = await bcrypt.compare(oldPassword, user.password);
  if (!isMatch) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "Old password is incorrect!");
  }

  const saltRounds = 12;
  const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

  const result = await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword, updatedAt: new Date() }, // ✅ Only updating password
  });

  return result;
};


const socialLogin = async (payload: { email: string, name: string, role: UserRoleEnum, image?: string }) => {

  const userData = await prisma.user.findUnique({
    where: {
      email: payload.email.trim(),
    },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      customerId: true,
      status: true,
      accountId: true,
      createdAt: true,
      updatedAt: true,
    }
  })
  if (userData) {
    const accessToken = jwtHelpers.generateToken({ id: userData.id, email: userData.email, role: userData.role }, { expiresIn: "24 hr" })
    return {
      id: userData.id,
      name: userData.name,
      email: userData.email,
      role: userData.role,
      customerId: userData.customerId,
      image: userData?.image,
      status: userData.status,
      accessToken: accessToken,
    };
  } else {
    const result = await prisma.user.create({
      data: {
        ...payload,
        status: "ACTIVATE",
      },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        role: true,
        customerId: true,
        status: true,
        accountId: true,
        createdAt: true,
        updatedAt: true,
      }
    })
    const stripeCustomer = await stripe.customers.create({
      email: payload.email.trim(),
      name: payload.name || undefined
    });



    if (!stripeCustomer.id) {
      throw new ApiError(
        httpStatus.EXPECTATION_FAILED,
        "Failed to create a Stripe customer"
      );
    }

    await prisma.user.update({
      where: { id: result.id },
      data: { customerId: stripeCustomer.id },
    });



    const accessToken = jwtHelpers.generateToken({ id: result.id, email: result.email, role: result.role }, { expiresIn: "24 hr" })
    return {
      id: result.id,
      name: result.name,
      email: result.email,
      role: result.role,
      customerId: result.customerId,
      image: result?.image,
      status: result.status,
      accessToken: accessToken,
    };

  };

}


export const AuthServices = {
  loginUserFromDB,
  forgotPassword,
  verifyOtp,
  changePassword,
  resendOtp,
  resetPassword,
  socialLogin
};
