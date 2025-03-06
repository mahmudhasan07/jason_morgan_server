import { PrismaClient } from "@prisma/client";
import { getStoreSchedules } from "../../utils/getStoreSchedules";
import ApiError from "../../errors/ApiError";
import { StatusCodes } from "http-status-codes";

const prisma = new PrismaClient();
const availableScheduleService = async (payload: { id: string, date: string }) => {
    const { id, date } = payload

    const todayDate = new Date().toISOString().split("T")

    if (date < todayDate[0]) {
        throw new ApiError(StatusCodes.BAD_GATEWAY, "you select pervious day")
    }


    const userProfile = await prisma.user.findUnique({
        where: {
            id: id
        },
        select: {
            id: true,
            name: true,
            BusinessProfile: true,
            Booking: true
        }
    })    

    const startDay = userProfile?.BusinessProfile[0].startDay
    const endDay = userProfile?.BusinessProfile[0].endDay
    const openingHour = userProfile?.BusinessProfile[0].startTime
    const closingHour = userProfile?.BusinessProfile[0].endTime
    // console.log(date, { startDay, endDay, openingHour, closingHour });

    const { isOpen, schedules } = getStoreSchedules(date, { startDay, endDay, openingHour, closingHour })

    const bookedSchedule = await prisma.booking.findMany({
        where: {
            serviceUserId: id,
            bookingDate: date
        },
        select: {
            bookingTime: true
        }
    })



    const availableTime = schedules.map(schedule => {
        const isBooked = bookedSchedule.some(booking => booking.bookingTime == schedule)
        return {
            time: schedule,
            booked: isBooked
        };
    });

    // const availableTime = schedules.some((e) => {
    //     bookedSchedule.map((time) => {
    //         if (time.bookingTime == e) {
    //             return {
    //                 time: e,
    //                 booked: true
    //             }
    //         }
    //         else {
    //             return {
    //                 time: e,
    //                 booked: false
    //             }
    //         }
    //     })
    // })


    // console.log(availableTime);


    // const bookedSchedule = userProfile?.Booking.map((e)=>{

    // })

    return availableTime

}

export const scheduleService = { availableScheduleService }