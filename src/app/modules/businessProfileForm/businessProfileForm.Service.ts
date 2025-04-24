import { stat } from "fs"
import ApiError from "../../errors/ApiError"
import prisma from "../../utils/prisma"
import { StatusCodes } from "http-status-codes"

const businessProfileFormServiceIntoDB = async (payload: any, id: string) => {

    const businessProfile = await prisma.businessProfile.findUnique({
        where: {
            id: id
        }
    })

    console.log(businessProfile?.id);
    
    if (!businessProfile) {
        throw new ApiError(StatusCodes.NOT_FOUND, "Business profile not found")
    }

    const result = await prisma.businessProfileForm.create({
        data: {
            businessId: businessProfile.id,
            userId: id,
            ...payload
        }
    })
    return result
}

const getBusinessProfileFormFromDB = async (id: string) => {

    const result = await prisma.businessProfileForm.findUnique({
        where: {
            businessId : id
        }
    })
    return result
}


export const businessProfileFormService = { businessProfileFormServiceIntoDB, getBusinessProfileFormFromDB }