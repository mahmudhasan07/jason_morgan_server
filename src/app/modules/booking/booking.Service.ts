import { Booking, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient()
const createBookingIntoDB = async (payload: Booking) => {

    const result = await prisma.booking.create({
        data: {
            ...payload
        }
    })
    return result
}

const getAllBooking = async () => {
    const result = await prisma.booking.findMany()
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
    getAllBooking
}