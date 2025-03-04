import { PrismaClient } from "@prisma/client";
import { getStoreSchedules } from "../../utils/getStoreSchedules";

const prisma = new PrismaClient();
const availableScheduleService = async (payload: { id: string, date: string }) => {
    const { id, date } = payload

    console.log(id, date);


    const today = new Date();
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

    const dateConvert = new Date(date);
    const options: Intl.DateTimeFormatOptions = { weekday: 'long' };
    const latestDay = Intl.DateTimeFormat('en-US', options).format(dateConvert);
    const userProfile = await prisma.user.findUnique({
        where: {
            id: id
        },
        select: {
            id: true,
            name: true,
            BusinessProfile: true
        }
    })

    const startDay = userProfile?.BusinessProfile[0].startDay
    const endDay = userProfile?.BusinessProfile[0].endDay
    const openingHour = userProfile?.BusinessProfile[0].startTime
    const closingHour = userProfile?.BusinessProfile[0].endTime
    console.log(date, { startDay, endDay, openingHour, closingHour });

    const { isOpen, schedules } = getStoreSchedules(date, { startDay, endDay, openingHour, closingHour })

    console.log(schedules);


    return userProfile

}

export const scheduleService = { availableScheduleService }