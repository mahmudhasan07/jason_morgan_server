import { PrismaClient } from "@prisma/client"
import { getDistance } from "geolib";

const prisma = new PrismaClient()
const findNearByServiceInDB = async (myLat: number, myLon: number) => {

    const allOwners = await prisma.businessProfile.findMany({
        select: {
            id: true,
            businessName: true,
            businessAddress: true,
            latitude: true,
            longitude: true,
            userDetails: {
                select: {
                    Service: true
                }

            }
        }
    })

    const nearbySalonsCount = allOwners
        .filter(salon => salon.latitude !== null && salon.longitude !== null)
        .filter(salon => {
            const distance = getDistance(
                { latitude: myLat, longitude: myLon },
                { latitude: salon.latitude as number, longitude: salon.longitude as number }
            );

            return distance <= 5000; // Distance within 5 km (5000 meters)
        });




    return nearbySalonsCount


}


export const findNearByService = { findNearByServiceInDB }