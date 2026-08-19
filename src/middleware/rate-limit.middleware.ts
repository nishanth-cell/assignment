import rateLimit from "express-rate-limit";

export const inquiryRateLimit =
  rateLimit({

    windowMs:
      10 * 60 * 1000,

    max: 5,

    message: {
      success: false,
      message:
        "Too many inquiries. Please try again later."
    },

    standardHeaders: true,

    legacyHeaders: false
  });