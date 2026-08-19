import { setupSwagger }
  from "./docs/swagger";



import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import authRoutes
  from "./routes/auth.routes";

import propertyRoutes
  from "./routes/property.routes";

import inquiryRoutes
  from "./routes/inquiry.routes";

const app = express();


app.use(helmet());

app.use(
  cors({
    origin: "*"
  })
);

app.use(
  express.json({
    limit: "1mb"
  })
);


const apiLimiter =
  rateLimit({
    windowMs:
      15 * 60 * 1000,

    max: 100,

    standardHeaders: true,

    legacyHeaders: false
  });

app.use(
  "/api",
  apiLimiter
);


app.get(
  "/api/health",
  (_req, res) => {

    res.json({
      success: true,
      message: "API is running"
    });

  }
);


app.use(
  "/api/auth",
  authRoutes
);

app.use(
  "/api/properties",
  propertyRoutes
);

app.use(
  "/api/inquiries",
  inquiryRoutes
);


app.use(
  (
    _req,
    res
  ) => {

    res.status(404).json({
      success: false,
      message: "Route not found"
    });

  }
);

setupSwagger(app);


export default app;