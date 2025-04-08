import { Booking, PrismaClient } from "@prisma/client";
import { notificationServices } from "../notifications/notification.service";

const prisma = new PrismaClient()
const createBookingIntoDB = async (payload: Booking, id: string) => {

    const result = await prisma.booking.create({
        data: {
            ...payload,
            userId: id
        }
    })

    await notificationServices.sendSingleNotification(id, payload.serviceUserId, { title: "New Booking", body: "You have a new booking" })

    return result


}

const getAllBookingForUser = async (id: string) => {

    const result = await prisma.booking.findMany({
        where: {
            userId: id
        }
    })
    return result
}
const getAllBookingForOwners = async (id: string) => {

    const result = await prisma.booking.findMany({
        where: {
            serviceUserId: id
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