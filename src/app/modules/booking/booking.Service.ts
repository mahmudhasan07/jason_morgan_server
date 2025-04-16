import { Booking, PrismaClient } from "@prisma/client";
import { notificationServices } from "../notifications/notification.service";

const prisma = new PrismaClient()
const createBookingIntoDB = async (payload: Booking, id: string) => {

    const result = await prisma.booking.create({
        data: {
            ...payload,
            userId: id,
        }
    })

    await notificationServices.sendSingleNotification(id, payload?.businessId, { title: "New Booking", body: "You have a new booking" });
    return result
}

const getAllBookingForUser = async (id: string) => {

    const result = await prisma.booking.findMany({
        where: {
            userId: id
        },
        include: {
            Service: {
                select: {
                    name: true,
                    price: true,
                    image: true
                }
            }
        }
    })

    const myBooking = result?.map((booking) => {
        return {
            id: booking.id,
            bookingDate: booking.bookingDate,
            bookingTime: booking.bookingTime,
            paid: booking.isPaid,
            serviceName: booking.Service.name,
            servicePrice: booking.Service.price,
            serviceImage: booking.Service.image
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
            CustomerForm: true
        }
    })
    return result
}

const deleteBooking = async (id: string) => {

    const result = await prisma.booking.delete({
        where: {
            id
        }
    })

}


export const bookingService = {
    createBookingIntoDB,
    getAllBookingForUser,
    getAllBookingForOwners
}