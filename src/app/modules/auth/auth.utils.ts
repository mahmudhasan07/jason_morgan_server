import nodemailer from "nodemailer";
import config from "../../../config";

const sendOtpEmail = async (email: string, otp: number) => {
  const transporter = nodemailer.createTransport({
    service: "Gmail",
    auth: {
      user: config.node_mailer_user,
      pass: config.node_mailer_pass,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Your OTP Code",
    text: `Your OTP code is ${otp}. It will expire in 5 minutes.`,
  };

  await transporter.sendMail(mailOptions);
};

export default sendOtpEmail;
