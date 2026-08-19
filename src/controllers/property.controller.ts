import {
  Response
} from "express";

import {
  AuthRequest
} from "../middleware/auth.middleware";

import * as propertyService
  from "../services/property.service";

import { uploadImage } from "../services/image.service";
import { pool } from "../config/database";
import { deleteImage } from "../services/image.service"


export const getSimilarProperties = async (
  req: any,
  res: Response
) => {
  try {
    const propertyId = Number(req.params.id);

    if (!Number.isInteger(propertyId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID"
      });
    }

    const properties =
      await propertyService.getSimilarProperties(
        propertyId
      );

    return res.status(200).json({
      success: true,
      data: properties
    });

  } catch (error) {
    console.error(
      "Get similar properties error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch similar properties"
    });
  }
};




export const uploadPropertyImages =
  async (
    req: AuthRequest,
    res: Response
  ) => {

    try {

      const propertyId =
        Number(req.params.id);

      const files =
        req.files as Express.Multer.File[];

      if (!files || files.length === 0) {
        return res.status(400).json({
          success: false,
          message: "No images uploaded"
        });
      }


      const propertyResult =
        await pool.query(
          `
          SELECT id
          FROM properties
          WHERE id = $1
          AND owner_id = $2
          AND status != 'DELETED'
          `,
          [
            propertyId,
            req.user!.id
          ]
        );


      if (propertyResult.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message:
            "Property not found or unauthorized"
        });
      }


      const uploadedImages = [];


      for (
        let index = 0;
        index < files.length;
        index++
      ) {

        const uploaded =
          await uploadImage(
            files[index].buffer,
            `properties/${propertyId}`
          );


        const result =
          await pool.query(
            `
            INSERT INTO property_images
            (
              property_id,
              image_url,
              public_id,
              sort_order,
              is_primary
            )
            VALUES ($1,$2,$3,$4,$5)
            RETURNING *
            `,
            [
              propertyId,
              uploaded.secure_url,
              uploaded.public_id,
              index,
              index === 0
            ]
          );


        uploadedImages.push(
          result.rows[0]
        );
      }


      return res.status(201).json({
        success: true,
        message: "Images uploaded successfully",
        data: uploadedImages
      });

    } catch (error) {

      console.error(error);

      return res.status(500).json({
        success: false,
        message: "Image upload failed"
      });
    }
  };


  export const deletePropertyImage =
  async (
    req: AuthRequest,
    res: Response
  ) => {

    try {

      const imageId =
        Number(req.params.imageId);


      const result =
        await pool.query(
          `
          SELECT
            pi.id,
            pi.public_id
          FROM property_images pi
          JOIN properties p
            ON p.id = pi.property_id
          WHERE pi.id = $1
          AND p.owner_id = $2
          `,
          [
            imageId,
            req.user!.id
          ]
        );


      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Image not found"
        });
      }


      const image =
        result.rows[0];


      await deleteImage(
        image.public_id
      );


      await pool.query(
        `
        DELETE FROM property_images
        WHERE id = $1
        `,
        [imageId]
      );


      return res.json({
        success: true,
        message: "Image deleted successfully"
      });

    } catch (error) {

      console.error(error);

      return res.status(500).json({
        success: false,
        message: "Failed to delete image"
      });
    }
  };


export const createProperty =
  async (
    req: AuthRequest,
    res: Response
  ) => {

    try {

      const property =
        await propertyService.createProperty(
          req.user!.id,
          req.body
        );

      return res.status(201).json({
        success: true,
        message: "Property created successfully",
        data: property
      });

    } catch (error) {

      console.error(error);

      return res.status(500).json({
        success: false,
        message: "Failed to create property"
      });
    }
  };


export const getProperties =
  async (
    req: any,
    res: Response
  ) => {

    try {

      const result =
        await propertyService.getProperties(
          req.query
        );

      return res.json({
        success: true,
        ...result
      });

    } catch (error) {

      console.error(error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch properties"
      });
    }
  };


  

export const getPropertyById = async (
  req: any,
  res: Response
) => {
  try {
    const propertyId = Number(req.params.id);

    if (!Number.isInteger(propertyId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID"
      });
    }

    const property =
      await propertyService.getPropertyById(
        propertyId
      );

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: property
    });

  } catch (error) {
    console.error(
      "Get property error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch property"
    });
  }
};