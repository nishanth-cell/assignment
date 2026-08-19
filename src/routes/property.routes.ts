import { Router } from "express";

import {
  createProperty,
  getProperties,
  getPropertyById,
  getSimilarProperties
} from "../controllers/property.controller";

import {
  authenticate
} from "../middleware/auth.middleware";

import {
  validate
} from "../middleware/validation.middleware";

import {
  createPropertySchema,
  propertyQuerySchema
} from "../validators/property.validator";

const router = Router();


// GET ALL / SEARCH / FILTER
router.get(
  "/",
  validate(propertyQuerySchema),
  getProperties
);


// GET PROPERTY DETAILS
router.get(
  "/:id",
  getPropertyById
);


// GET SIMILAR PROPERTIES
router.get(
  "/:id/similar",
  getSimilarProperties
);


// CREATE PROPERTY
router.post(
  "/",
  authenticate,
  validate(createPropertySchema),
  createProperty
);

export default router;