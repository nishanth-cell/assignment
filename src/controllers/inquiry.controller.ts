import { Response } from "express";

import {
  AuthRequest
} from "../middleware/auth.middleware";

import * as inquiryService
  from "../services/inquiry.service";


export const createInquiry =
  async (
    req: AuthRequest,
    res: Response
  ) => {

    try {

      const {
        propertyId,
        message
      } = req.body;


      const inquiry =
        await inquiryService.createInquiry(
          req.user!.id,
          propertyId,
          message
        );


      return res.status(201).json({
        success: true,
        message: "Inquiry submitted successfully",
        data: inquiry
      });

    } catch (error: any) {

      if (
        error.message ===
        "PROPERTY_NOT_FOUND"
      ) {
        return res.status(404).json({
          success: false,
          message: "Property not found"
        });
      }


      if (
        error.message ===
        "OWNER_CANNOT_INQUIRE"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "You cannot inquire about your own property"
        });
      }


      if (
        error.message ===
        "DUPLICATE_INQUIRY"
      ) {
        return res.status(409).json({
          success: false,
          message:
            "You have already submitted an inquiry for this property"
        });
      }


      return res.status(500).json({
        success: false,
        message: "Failed to submit inquiry"
      });
    }
  };