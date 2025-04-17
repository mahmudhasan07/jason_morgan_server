import prisma from "../../utils/prisma";

const createCouponIntoDB = async (data: any) => {
    const result = await prisma.coupon.create({ data: data });
    return result;
};

const checkCouponValidity = async (couponCode: string) => {
    const result = await prisma.coupon.findUnique({
        where: {
            code: couponCode
        },
    });
    return result;
};


const deleteCouponFromDB = async (id: string) => {
    const result = await prisma.coupon.delete({
        where: {    
            id
        }
    }); 
    return result;
}

export const couponService = { createCouponIntoDB, checkCouponValidity, deleteCouponFromDB };
