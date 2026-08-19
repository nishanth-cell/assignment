import { pool } from "../config/database";


export const createProperty = async (
  ownerId: string,
  data: any
) => {

  const result =
    await pool.query(
      `
      INSERT INTO properties
      (
        owner_id,
        title,
        description,
        property_type,
        city,
        location,
        address,
        price,
        bedrooms,
        bathrooms,
        area_sqft
      )
      VALUES
      (
        $1,$2,$3,$4,$5,
        $6,$7,$8,$9,$10,$11
      )
      RETURNING *
      `,
      [
        ownerId,
        data.title,
        data.description ?? null,
        data.propertyType,
        data.city,
        data.location,
        data.address ?? null,
        data.price,
        data.bedrooms,
        data.bathrooms ?? null,
        data.areaSqft ?? null
      ]
    );

  return result.rows[0];
};


export const getProperties = async (
  filters: any
) => {

  const {
    city,
    propertyType,
    minPrice,
    maxPrice,
    bedrooms,
    page = 1,
    limit = 20,
    sort = "newest"
  } = filters;

  const conditions: string[] = [
    "p.status = 'ACTIVE'"
  ];

  const values: any[] = [];

  let parameterIndex = 1;


  if (city) {
    conditions.push(
      `p.city ILIKE $${parameterIndex}`
    );

    values.push(`%${city}%`);

    parameterIndex++;
  }


  if (propertyType) {
    conditions.push(
      `p.property_type = $${parameterIndex}`
    );

    values.push(propertyType);

    parameterIndex++;
  }


  if (minPrice !== undefined) {
    conditions.push(
      `p.price >= $${parameterIndex}`
    );

    values.push(minPrice);

    parameterIndex++;
  }


  if (maxPrice !== undefined) {
    conditions.push(
      `p.price <= $${parameterIndex}`
    );

    values.push(maxPrice);

    parameterIndex++;
  }


  if (bedrooms !== undefined) {
    conditions.push(
      `p.bedrooms = $${parameterIndex}`
    );

    values.push(bedrooms);

    parameterIndex++;
  }


  const whereClause =
    conditions.join(" AND ");


  let orderBy =
    "p.created_at DESC, p.id DESC";

  if (sort === "oldest") {
    orderBy =
      "p.created_at ASC, p.id ASC";
  }

  if (sort === "price_asc") {
    orderBy =
      "p.price ASC, p.id ASC";
  }

  if (sort === "price_desc") {
    orderBy =
      "p.price DESC, p.id DESC";
  }


  const offset =
    (Number(page) - 1) * Number(limit);


  const countResult =
    await pool.query(
      `
      SELECT COUNT(*)
      FROM properties p
      WHERE ${whereClause}
      `,
      values
    );


  const queryValues = [
    ...values,
    Number(limit),
    offset
  ];


  const result =
    await pool.query(
      `
      SELECT
        p.id,
        p.title,
        p.city,
        p.location,
        p.price,
        p.property_type,
        p.bedrooms,
        p.bathrooms,
        p.area_sqft,
        p.created_at,

        COALESCE(
          json_agg(
            json_build_object(
              'id', pi.id,
              'imageUrl', pi.image_url,
              'isPrimary', pi.is_primary
            )
            ORDER BY pi.sort_order
          )
          FILTER (WHERE pi.id IS NOT NULL),
          '[]'
        ) AS images

      FROM properties p

      LEFT JOIN property_images pi
        ON pi.property_id = p.id

      WHERE ${whereClause}

      GROUP BY p.id

      ORDER BY ${orderBy}

      LIMIT $${parameterIndex}
      OFFSET $${parameterIndex + 1}
      `,
      queryValues
    );


  const total =
    Number(countResult.rows[0].count);

  return {
    properties: result.rows,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages:
        Math.ceil(total / Number(limit))
    }
  };
};

export const getSimilarProperties =
  async (
    propertyId: number
  ) => {

    const result =
      await pool.query(
        `
        SELECT
          p.id,
          p.title,
          p.city,
          p.price,
          p.property_type,
          p.bedrooms,
          p.area_sqft,

          (
            CASE
              WHEN p.city = target.city
                THEN 40
              ELSE 0
            END

            +

            CASE
              WHEN p.property_type =
                   target.property_type
                THEN 30
              ELSE 0
            END

            +

            CASE
              WHEN p.bedrooms =
                   target.bedrooms
                THEN 20
              ELSE 0
            END

            +

            CASE
              WHEN p.price BETWEEN
                   target.price * 0.8
                   AND target.price * 1.2
                THEN 10
              ELSE 0
            END
          ) AS similarity_score

        FROM properties p

        CROSS JOIN (
          SELECT
            city,
            property_type,
            bedrooms,
            price
          FROM properties
          WHERE id = $1
        ) target

        WHERE p.id != $1
        AND p.status = 'ACTIVE'

        ORDER BY similarity_score DESC

        LIMIT 10
        `,
        [propertyId]
      );

    return result.rows;
  };

  export const getPropertyById =
  async (propertyId: number) => {

    const result =
      await pool.query(
        `
        SELECT
          p.id,
          p.title,
          p.description,
          p.property_type,
          p.city,
          p.location,
          p.address,
          p.price,
          p.bedrooms,
          p.bathrooms,
          p.area_sqft,
          p.created_at,

          u.id AS owner_id,
          u.name AS owner_name,

          COALESCE(
            json_agg(
              DISTINCT jsonb_build_object(
                'id', pi.id,
                'imageUrl', pi.image_url,
                'publicId', pi.public_id,
                'isPrimary', pi.is_primary
              )
            ) FILTER (WHERE pi.id IS NOT NULL),
            '[]'
          ) AS images

        FROM properties p

        JOIN users u
          ON u.id = p.owner_id

        LEFT JOIN property_images pi
          ON pi.property_id = p.id

        WHERE p.id = $1
        AND p.status = 'ACTIVE'

        GROUP BY p.id, u.id
        `,
        [propertyId]
      );

    return result.rows[0];
  };