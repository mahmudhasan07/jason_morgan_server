import { PrismaClient } from "@prisma/client";


interface IReview {
    serviceId: string
    businessId: string
    rating: number
    review: string
}

const prisma = new PrismaClient()
const createReviewIntoDB = async (payload: IReview, id: string) => {

    const result = await prisma.review.create({
        data: {
            ...payload,
            userId: id
        }
    })
    return result

};

export const reviewService = { createReviewIntoDB }
