import { z } from "zod";

export const createInquirySchema =
  z.object({

    body: z.object({

      propertyId:
        z.coerce.number().int().positive(),

      message:
        z
          .string()
          .min(10)
          .max(1000)
    })
  });