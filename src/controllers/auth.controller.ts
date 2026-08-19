import {
  Request,
  Response
} from "express";

import * as authService
  from "../services/auth.service";


export const register = async (
  req: Request,
  res: Response
) => {

  try {

    const {
      name,
      email,
      password
    } = req.body;

    const user =
      await authService.register(
        name,
        email,
        password
      );

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      data: user
    });

  } catch (error: any) {

    if (error.message === "EMAIL_EXISTS") {
      return res.status(409).json({
        success: false,
        message: "Email already registered"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Registration failed"
    });
  }
};


export const login = async (
  req: Request,
  res: Response
) => {

  try {

    const {
      email,
      password
    } = req.body;

    const result =
      await authService.login(
        email,
        password
      );

    return res.json({
      success: true,
      message: "Login successful",
      data: result
    });

  } catch (error: any) {

    if (
      error.message ===
      "INVALID_CREDENTIALS"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Login failed"
    });
  }
};


export const refresh = async (
  req: Request,
  res: Response
) => {

  try {

    const {
      refreshToken
    } = req.body;

    const accessToken =
      await authService.refreshAccessToken(
        refreshToken
      );

    return res.json({
      success: true,
      data: {
        accessToken
      }
    });

  } catch {

    return res.status(401).json({
      success: false,
      message: "Invalid refresh token"
    });
  }
};