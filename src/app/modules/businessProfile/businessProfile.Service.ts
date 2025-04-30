import { BusinessProfile, PrismaClient } from "@prisma/client";
import { getImageUrl } from "../../helpers/fileUploader";

const prisma = new PrismaClient();

const createBusinessProfile = async (payload: BusinessProfile, id: string, file: any) => {

    const image = file && getImageUrl(file)

    const result = await prisma.businessProfile.create({
        data: {
            ...payload,
            image: image ?? undefined,
            userId: id
        }
    })

    return result;
}

const getMyBusinessProfileFromDB = async (id: string) => {
    const result = await prisma.businessProfile.findUnique({
        where: {
            userId: id
        }
    })
    return result
}

const getBusinessProfile = async (rate: string) => {
    const result = await prisma.businessProfile.findMany({
        include: {
            Review: {
                orderBy: {
                    createdAt: "desc"
                }
            }
        }

    });

    const allBusinessProfile = result?.map((businessProfile) => {
        const averageReview = businessProfile?.Review && businessProfile?.Review.reduce((prev: any, curr: any) => prev + curr.rating, 0) / parseInt(businessProfile?.Review.length.toString()) || 0

        const { Review, ...withoutReview } = businessProfile
        return { ...withoutReview, averageReview }

    })
    if (rate ) {
       return allBusinessProfile.filter((businessProfile) =>  businessProfile.averageReview >= parseFloat(rate))
    }

    return allBusinessProfile;
}

const getSingleBusinessProfile = async (id: string) => {

    const result = await prisma.businessProfile.findUnique({
        where: {
            id
        },
        include: {
            Review: {
                select: {
                    userDetails: {
                        select: {
                            name: true,
                            image: true
                        }
                    },
                    rating: true,
                    review: true
                }
            },
            Service: true
        }
    })

    const averageReview = result?.Review && result?.Review.reduce((prev: any, curr: any) => prev + curr.rating, 0) / parseInt(result?.Review.length.toString()) || 1

    return { ...result, averageReview }
}



const updateBusinessProfile = async (payload: BusinessProfile, id: string, file: any) => {

    const image = file && getImageUrl(file)
    const result = await prisma.businessProfile.update({
        where: {
            id
        },
        data: {
            ...payload,
            image: image ?? undefined,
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