import {
  Request,
  Response,
  NextFunction
} from "express";

import { verifyAccessToken } from "../utils/jwt";

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

export const authenticate = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authorization =
      req.headers.authorization;

    if (
      !authorization ||
      !authorization.startsWith("Bearer ")
    ) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    const token =
      authorization.split(" ")[1];

    const decoded = verifyAccessToken(token);

    req.user = decoded;

    next();

  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired access token"
    });
  }
};