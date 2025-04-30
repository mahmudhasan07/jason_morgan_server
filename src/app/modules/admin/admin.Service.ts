import { PrismaClient, UserRoleEnum } from "@prisma/client"

const prisma = new PrismaClient()
const userAllFormDB = async (email: any, role: any) => {

    console.log(email, role, "email and role");


    const result = await prisma.user.findMany({
        where: email || role ? {
            AND: [
                email && { email: { contains: email, mode: "insensitive" } },
                role && { role: { in: Array.isArray(role) ? role : [role] } }
            ].filter(Boolean) // Removes undefined values
        } : {
            role: { not: UserRoleEnum.SUPERADMIN }
        }
    });

    console.log(result);
    return result

};


const usersDetailsFormDB = async (id: string) => {
    const result = await prisma.user.findUnique({
        where: {
            id
        },
        include: {
            BusinessProfile: {
                include: {
                    Service: true
                }
            }

        }
    })
    return result
}

const paymentDetailsFormDB = async () => {
    console.log("hello from payment details form db");


    const result = await prisma.payment.findMany({
        include: {
            User: {
                select: {
                    id: true,
                    name: true,
                    image: true,
                    email: true
                }
            },
            bookingDetails: {
                select: {
                    id: true,
                    bookingDate: true,
                    bookingTime: true,
                    isPaid: true,
                    Service: {
                        select: {
                            name: true
                        }
                    }
                }
            }
        }
    })
    return result

}


const dashboardInfoFormDB = async () => {
    const userLength = await prisma.user.findMany({
        where: {
            role:  UserRoleEnum.CUSTOMER 
        }
    })
    const ownerLength = await prisma.user.findMany({
        where: {
            role:  UserRoleEnum.OWNER 
        }
    })

    const totalIncome = await prisma.payment.aggregate({

        _sum: {
            amount: true
        }
    })


    return { userLength: userLength.length, ownerLength: ownerLength.length, totalIncome: totalIncome._sum.amount }

}





export const adminService = { userAllFormDB, usersDetailsFormDB, paymentDetailsFormDB, dashboardInfoFormDB }