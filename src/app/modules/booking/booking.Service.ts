import { Booking, BookingStatus, PrismaClient } from "@prisma/client";
import { notificationServices } from "../notifications/notification.service";
import ApiError from "../../errors/ApiError";
import { StatusCodes } from "http-status-codes";

const prisma = new PrismaClient()
const createBookingIntoDB = async (payload: Booking, id: string) => {

    console.log(payload, "payload");
    

    const findUser = await prisma.businessProfile.findUnique({ where: { id: payload?.businessId } });
    if (!findUser) {
        throw new ApiError(StatusCodes.NOT_FOUND, "Business not found");
    }

    const result = await prisma.booking.create({
        data: {
            ...payload,
            userId: id,
        }
    })


    await notificationServices.sendSingleNotification(id, findUser.id, { title: "New Booking", body: "You have a new booking" });
    return result
}

const getAllBookingForUser = async (id: string, status: string) => {

    const result = await prisma.booking.findMany({
        where: {
            userId: id,
            status:  status.toUpperCase() as BookingStatus
        },
        include: {
            Service: {
                select: {
                    name: true,
                    id: true,
                    price: true,
                    discountPrice: true,
                    image: true
                }
            },
            businessDetails: {
                select: {
                    businessName: true,
                    businessAddress: true,
                    image: true,
                    Review: true,
                    userId: true
                }
            }
        }
    })

    const myBooking = result?.map((booking) => {


        const averageRating = booking.businessDetails.Review.reduce((prev: any, curr: any) => prev + curr.rating, 0)/parseInt(booking.businessDetails.Review.length.toString())

        return {
            id: booking.id,
            bookingDate: booking.bookingDate,
            bookingTime: booking.bookingTime,
            paid: booking.isPaid,
            status: booking.status,
            serviceId: booking.Service.id,
            serviceName: booking.Service.name,
            servicePrice: booking.Service.discountPrice ? booking.Service.discountPrice : booking.Service.price,
            serviceImage: booking.Service.image,
            providerId : booking.businessDetails.userId,
            businessName: booking.businessDetails.businessName,
            businessAddress: booking.businessDetails.businessAddress,
            businessImage: booking.businessDetails.image,
            review: averageRating
        }
    })
    return myBooking
}

const getAllBookingForUserStatus = async (id: string) => {
    
    const result = await prisma.booking.findMany({
        where: {
            userId: id,
            status: {
                in: ["COMPLETED", "CANCELLED"]
            }
        },
        include: {
            Service: {
                select: {
                    name: true,
                    id: true,
                    price: true,
                    discountPrice: true,
                    image: true
                }
            },
            businessDetails: {
                select: {
                    businessName: true,
                    businessAddress: true,
                    image: true,
                    Review: true,
                    userId: true
                }
            }
        }
    })

    const myBooking = result?.map((booking) => {


        const averageRating = booking.businessDetails.Review.reduce((prev: any, curr: any) => prev + curr.rating, 0)/parseInt(booking.businessDetails.Review.length.toString())

        return {
            id: booking.id,
            bookingDate: booking.bookingDate,
            bookingTime: booking.bookingTime,
            paid: booking.isPaid,
            status: booking.status,
            serviceId: booking.Service.id,
            serviceName: booking.Service.name,
            servicePrice: booking.Service.discountPrice ? booking.Service.discountPrice : booking.Service.price,
            serviceImage: booking.Service.image,
            providerId : booking.businessDetails.userId,
            businessName: booking.businessDetails.businessName,
            businessAddress: booking.businessDetails.businessAddress,
            businessImage: booking.businessDetails.image,
            review: averageRating
        }
    })
    return myBooking

}


const getAllBookingForOwners = async (id: string) => {

    const result = await prisma.booking.findMany({
        where: {
            businessDetails: {
                userId: id
            }
        },
        include: {
            CustomerForm: true,
            Service: {
                select: {
                    name: true,
                    image: true
                }
            },
            userDetails: {
                select: {
                    id: true,
                    name: true,
                    image: true,
                    email: true
                }
            }
        }
    })

    const ownerBooking = result?.map((booking) => {

        return {
            id: booking.id,
            bookingDate: booking.bookingDate,
            bookingTime: booking.bookingTime,
            paid: booking.isPaid,
            serviceName: booking.Service.name,
            serviceImage: booking.Service.image,
            customerId: booking.userDetails?.id,
            customerName: booking?.userDetails?.name,
            customerEmail: booking.userDetails?.email,
            customerImage: booking.userDetails?.image,
            customerForm: booking.CustomerForm
        }

    })

    return ownerBooking
}


const getSingleBookingFromDB = async (id: string) => {
    const result = await prisma.booking.findUnique({
        where: {
            id
        },
        select : {
            id : true,
            bookingDate : true,
            bookingTime : true,
            isPaid : true,
            status : true,
            Service : {
                select : {
                    name : true,
                    description : true,
                    image : true,
                    price : true,
                    discountPrice : true
                }
            }
        }

    })
    return result
}

const cancelBooking = async (id: string) => {

    const result = await prisma.booking.update({
        where: {
            id
        },
        data : {
            status : "CANCELLED"
        }
    })
return result
} 


export const bookingService = {
    createBookingIntoDB,
    getAllBookingForUser,
    getAllBookingForOwners,
    cancelBooking,
    getSingleBookingFromDB,
    getAllBookingForUserStatus
}