import { pool } from "../config/database";

export const createInquiry =
  async (
    senderId: string,
    propertyId: number,
    message: string
  ) => {

    const property =
      await pool.query(
        `
        SELECT
          id,
          owner_id
        FROM properties
        WHERE id = $1
        AND status = 'ACTIVE'
        `,
        [propertyId]
      );


    if (property.rows.length === 0) {
      throw new Error(
        "PROPERTY_NOT_FOUND"
      );
    }


    const ownerId =
      property.rows[0].owner_id;


    if (ownerId === senderId) {
      throw new Error(
        "OWNER_CANNOT_INQUIRE"
      );
    }


    try {

      const result =
        await pool.query(
          `
          INSERT INTO inquiries
          (
            property_id,
            sender_id,
            owner_id,
            message
          )
          VALUES ($1,$2,$3,$4)
          RETURNING *
          `,
          [
            propertyId,
            senderId,
            ownerId,
            message
          ]
        );


      return result.rows[0];

    } catch (error: any) {

      if (
        error.code === "23505"
      ) {
        throw new Error(
          "DUPLICATE_INQUIRY"
        );
      }

      throw error;
    }
  };