import { Request } from "express";

const createServiceIntoDB = async (req: Request) => {
    const data = req.body;
    const file = req.files as any;
    const images = file && file.map((e: { location: string }) => e?.location);

}

export const serviceService = {createServiceIntoDB}