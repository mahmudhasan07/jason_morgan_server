import { BusinessProfile, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const createBusinessProfile = async (payload: BusinessProfile, id : string) => {

    const result = await prisma.businessProfile.create({
        data: {
            ...payload,
            userId : id
        }
    })

    return result;
}

const getMyBusinessProfileFromDB = async (id: string) => {
    const result = await prisma.businessProfile.findFirst({
        where: {
            userId: id
        }
    })
    return result
}

const getBusinessProfile = async () => {
    const result = await prisma.businessProfile.findMany();
    return result;
}

const getSingleBusinessProfile = async (id: string) => {
    const result = await prisma.businessProfile.findUnique({
        where: {
            id
        }
    })
    return result
}

const updateBusinessProfile = async (payload: BusinessProfile, id: string) => {
    const result = await prisma.businessProfile.update({
        where: {
            id
        },
        data: {
            ...payload
        }
    })
    return result
}

const deleteBusinessProfile = async (id: string) => {
    const result = await prisma.businessProfile.delete({
        where: {
            id
        }
    })
    return result
}


export const businessProfileService = { createBusinessProfile, getBusinessProfile, getSingleBusinessProfile, updateBusinessProfile, deleteBusinessProfile, getMyBusinessProfileFromDB };