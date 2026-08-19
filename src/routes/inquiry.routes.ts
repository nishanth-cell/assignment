import { Router } from "express";

import {
  createInquiry
} from "../controllers/inquiry.controller";

import {
  authenticate
} from "../middleware/auth.middleware";

import {
  validate
} from "../middleware/validation.middleware";

import {
  inquiryRateLimit
} from "../middleware/rate-limit.middleware";

import {
  createInquirySchema
} from "../validators/inquiry.validator";

const router = Router();

router.post(
  "/",
  authenticate,
  inquiryRateLimit,
  validate(createInquirySchema),
  createInquiry
);

export default router;