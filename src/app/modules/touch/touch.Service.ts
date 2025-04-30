import prisma from "../../utils/prisma"

const touchServiceIntoDB = async (data: any) => {
    const result = await prisma.touch.create({
        data: {
            name: data.name,
            email: data.email,
            phone: data.phone,
            message: data.message
        }
    })
    return result
}

const touchServiceFormDB = async () => {
    const result = await prisma.touch.findMany({
        orderBy: {
            createdAt: "desc"
        }
    })
    return result
}


export const touchService = {
    touchServiceIntoDB,
    touchServiceFormDB
}