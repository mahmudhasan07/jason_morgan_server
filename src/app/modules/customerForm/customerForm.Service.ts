import { CustomerForm, PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()
const createCustomerFormIntoDB = async (body: any, file: any, id: string) => {

    const result = await prisma.customerForm.create({
        data: {
            ...body,
            userId: id,
            clientSignature: file?.location
        }
    })

    return result
}


export const customerFormService = { createCustomerFormIntoDB }