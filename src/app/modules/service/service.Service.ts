import { PrismaClient } from "@prisma/client";
import { stripe } from "../../utils/stripe";
import ApiError from "../../errors/ApiError";
import httpStatus from "http-status";
import { StripeServices } from "../payment/payment.service";
import { getImageUrl } from "../../helpers/fileUploader";

const prisma = new PrismaClient();

const createServiceIntoDB = async (file: any, body: any, id: string) => {    

    const imageUrl = file && getImageUrl(file)

    const existingUser = await prisma.user.findUnique({
        where: {
            id
        },
        include: {
            BusinessProfile: {
                select: {
                    id: true,
                }
            }
        }
    })


    if (!existingUser) {
        throw new ApiError(httpStatus.NOT_FOUND, "User not found")
    }

    if (existingUser?.accountId === null && existingUser?.email) {
        const stripeAccount = await stripe.accounts.create({
            type: "express",
            country: "US",
            email: existingUser?.email,
            metadata: {
                userId: id,
            },
            capabilities: {
                card_payments: { requested: true },
                transfers: { requested: true },
            },
        });


        if (!stripeAccount || !stripeAccount.id) {
            throw new ApiError(
                httpStatus.INTERNAL_SERVER_ERROR,
                "Failed to create a Stripe account"
            );
        }
        let updateUser = await prisma.user.update({
            where: {
                id: id,
            },
            data: {
                accountId: stripeAccount.id,
            },
        });


        StripeServices.generateNewAccountLink(updateUser);


        throw new ApiError(
            httpStatus.EXPECTATION_FAILED,
            "We sent you an onboarding URL. Please check your email."
        );
    }
    else if (existingUser?.accountId) {
        const isAccount = await stripe.accounts.retrieve(
            existingUser?.accountId as string
        );

        console.log(isAccount?.details_submitted, isAccount?.charges_enabled, "isAccount");


        if (!isAccount.details_submitted || !isAccount.charges_enabled) {
            await StripeServices.generateNewAccountLink(existingUser);
            throw new ApiError(
                httpStatus.EXPECTATION_FAILED,
                "We sent you an onboarding URL, Please check your email. If you face any issues, please contact support."
            );
        }
    }


    const result = await prisma.service.create({

        data: {
            ...body,
            businessId: existingUser?.BusinessProfile?.id,
            image: imageUrl,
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
                businessDetails: {
                    select: {
                        businessName: true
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
            businessDetails: {
                select: {
                    businessName: true,
                    businessAddress: true,
                    image: true,
                    Review: true,
                    userId: true
                }
            },
        }
    })

    // const totalReview = result?.Review.reduce((prev: any, curr: any) => prev + curr.rating, 0)
    // const data = { ...result, totalReview: totalReview,  }
    return result
}

const getSearchServiceFromDB = async (service: string) => {
    const result = await prisma.service.findMany({
        where: {
            name: {
                contains: service,
                mode: "insensitive"
            }
        },
        select: {
            name: true,
            image: true,
            price: true,
            discountPrice: true,
            businessDetails: true
        }
    })

    const searchResult = result?.map((service) => {

        const location = service?.businessDetails && service?.businessDetails.businessAddress
        // const averageRating = service?.Review.reduce((prev: any, curr: any) => prev + curr.rating, 0)

        return { ...service, location }

    })

    return searchResult
}


const updateServiceIntoDB = async (file: any, body: any, id: string) => {

    const imageUrl = file && getImageUrl(file)

    const result = await prisma.service.update({
        where: {
            id
        },
        data: {
            ...body,
            image: imageUrl ?? undefined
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
            businessDetails: {
                userId: id
            }
        }
    })
    return result;
}


const getServiceByBusinessId = (id: string) => {
    const result = prisma.service.findMany({
        where: {
            businessId: id
        }
    })
    return result;
}


const getOfferServiceFromDB = async () => {
    const result = await prisma.service.findMany({
        where: {
            discountPrice: {
                gt: 0
            }
        }
    })
    return result
}

const getOwnerOfferServiceFromDB = async (id: string) => {
    const result = await prisma.service.findMany({
        where: {
            discountPrice: {
                gt: 0
            },
            businessDetails: {
                userId: id
            }
        }
    })
    return result
}

export const serviceService = { createServiceIntoDB, getServiceFromDB, getSingleServiceFromDB, updateServiceIntoDB, deleteServiceFromDB, getMyServiceFromDB, getSearchServiceFromDB, getServiceByBusinessId, getOfferServiceFromDB, getOwnerOfferServiceFromDB }