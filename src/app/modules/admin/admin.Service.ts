import { PrismaClient, UserRoleEnum } from "@prisma/client"

const prisma = new PrismaClient()
const userAllFormDB = async (email: any, role: any) => {

    return await prisma.user.findMany({
        where: email || role ? {
            OR: [
                email && { email: { contains: email, mode: "insensitive" } },
                role && { role: { in: Array.isArray(role) ? role : [role] } }
            ].filter(Boolean) // Removes undefined values
        } : {
            role: { not: UserRoleEnum.SUPERADMIN }
        }
    });
};


const usersDetailsFormDB = async (id: string) => {
    const result = await prisma.user.findUnique({
        where: {
            id
        },
        include: {
            BusinessProfile: true,
            Booking : {
                select :{
                    Service : {
                        select : {
                            name : true,
                            image : true
                            
                        }
                    }
                }
            }
        }
    })
    return result
}






export const adminService = { userAllFormDB, usersDetailsFormDB }