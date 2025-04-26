import { PrismaClient } from "@prisma/client";


interface IReview {
    serviceId: string
    businessId: string
    rating: number
    review: string
}

const prisma = new PrismaClient()
const createReviewIntoDB = async (payload: IReview, id: string) => {

    console.log(id, "id");
    console.log(payload, "payload");
    
    const businessId = await prisma.service.findUnique({ where: { id: payload.serviceId }, include:{
        businessDetails : {
            select: {
                id: true
            }
        }
    } });
    if (!businessId) {
        throw new Error("Business not found");
    }

    const result = await prisma.review.create({
        data: {
            ...payload,
            userId: id,
            businessId : businessId?.businessDetails?.id
        }
    })

    console.log(result, "result");
    
    return result

};

export const reviewService = { createReviewIntoDB }
