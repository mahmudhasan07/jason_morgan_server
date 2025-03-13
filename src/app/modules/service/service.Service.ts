import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const createServiceIntoDB = async (file: any, body: any, id: string) => {


    const result = await prisma.service.create({
        data: {
            ...body,
            userId: id,
            image: file && file?.location
        }
    })

    return result;
}

const getServiceFromDB = async (offer: string) => {

    if (offer) {
        const result = await prisma.service.findMany({
            where: {
                discountPrice: {
                    gt: 0
                }
            },
            include: {
                userDetails: {
                    select: {
                        name: true,
                        email: true,
                        id: true

                    }
                }
            }
        })
        return result
    }

    const result = await prisma.service.findMany();
    return result
}

const getSingleServiceFromDB = async (id: string) => {

    const result = await prisma.service.findUnique({
        where: {
            id
        },
        include: {
            userDetails: {
                select: {
                    BusinessProfile: true
                }
            },
            Review: true,
        }

    })

    const totalReview = result?.Review.reduce((prev: any, curr: any) => prev + curr.rating, 0)
    const data = { ...result, totalReview: totalReview, avgRating: totalReview / (result?.Review?.length || 1) }
    return data
}

const getSearchServiceFromDB = async (service: string) => {
    const result = await prisma.service.findMany({
        where: {
            name: service
        }
    })
    return result
}


const updateServiceIntoDB = async (file: any, body: any, id: string) => {

    const findSingle = await prisma.service.findUnique({
        where: {
            id
        }
    })

    const result = await prisma.service.update({
        where: {
            id
        },
        data: {
            ...body,
            image: file && file?.location || findSingle?.image
        }
    })

    return result;
}

const deleteServiceFromDB = async (id: string) => {

    const result = await prisma.service.delete({
        where: {
            id
        }
    })

    return result;
}

const getMyServiceFromDB = (id: string) => {
    const result = prisma.service.findMany({
        where: {
            userId: id
        }
    })
    return result;
}


export const serviceService = { createServiceIntoDB, getServiceFromDB, getSingleServiceFromDB, updateServiceIntoDB, deleteServiceFromDB, getMyServiceFromDB, getSearchServiceFromDB }