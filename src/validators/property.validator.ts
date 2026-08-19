import { z } from "zod";

const propertyTypes = [
  "APARTMENT",
  "HOUSE",
  "VILLA",
  "PLOT",
  "STUDIO",
  "COMMERCIAL"
] as const;


export const createPropertySchema =
  z.object({

    body: z.object({

      title: z
        .string()
        .min(3)
        .max(200),

      description: z
        .string()
        .max(5000)
        .optional(),

      propertyType:
        z.enum(propertyTypes),

      city: z
        .string()
        .min(2)
        .max(100),

      location: z
        .string()
        .min(2)
        .max(150),

      address:
        z.string().max(500).optional(),

      price:
        z.coerce.number().positive(),

      bedrooms:
        z.coerce.number().int().min(0),

      bathrooms:
        z.coerce.number().int().min(0).optional(),

      areaSqft:
        z.coerce.number().int().positive().optional()
    })
  });


export const propertyQuerySchema =
  z.object({

    query: z.object({

      city:
        z.string().optional(),

      propertyType:
        z.enum(propertyTypes).optional(),

      minPrice:
        z.coerce.number().min(0).optional(),

      maxPrice:
        z.coerce.number().min(0).optional(),

      bedrooms:
        z.coerce.number().int().min(0).optional(),

      page:
        z.coerce.number().int().min(1).default(1),

      limit:
        z.coerce.number().int().min(1).max(100).default(20),

      sort:
        z.enum([
          "newest",
          "oldest",
          "price_asc",
          "price_desc"
        ]).default("newest")
    })
  });