import bcrypt from "bcrypt";
import crypto from "crypto";

import { pool } from "../config/database";

import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken
} from "../utils/jwt";

const hashToken = (token: string) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};

export const register = async (
  name: string,
  email: string,
  password: string
) => {

  const existingUser =
    await pool.query(
      `
      SELECT id
      FROM users
      WHERE email = $1
      `,
      [email.toLowerCase()]
    );

  if (existingUser.rows.length > 0) {
    throw new Error("EMAIL_EXISTS");
  }

  const passwordHash =
    await bcrypt.hash(password, 12);

  const result =
    await pool.query(
      `
      INSERT INTO users
      (
        name,
        email,
        password_hash
      )
      VALUES ($1, $2, $3)
      RETURNING
        id,
        name,
        email,
        role,
        created_at
      `,
      [
        name,
        email.toLowerCase(),
        passwordHash
      ]
    );

  return result.rows[0];
};


export const login = async (
  email: string,
  password: string
) => {

  const result =
    await pool.query(
      `
      SELECT *
      FROM users
      WHERE email = $1
      `,
      [email.toLowerCase()]
    );

  if (result.rows.length === 0) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const user = result.rows[0];

  const passwordValid =
    await bcrypt.compare(
      password,
      user.password_hash
    );

  if (!passwordValid) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const payload = {
    id: user.id,
    role: user.role
  };

  const accessToken =
    generateAccessToken(payload);

  const refreshToken =
    generateRefreshToken(payload);

  const tokenHash =
    hashToken(refreshToken);

  await pool.query(
    `
    INSERT INTO refresh_tokens
    (
      user_id,
      token_hash,
      expires_at
    )
    VALUES (
      $1,
      $2,
      NOW() + INTERVAL '7 days'
    )
    `,
    [
      user.id,
      tokenHash
    ]
  );

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    accessToken,
    refreshToken
  };
};


export const refreshAccessToken = async (
  refreshToken: string
) => {

  const decoded =
    verifyRefreshToken(refreshToken);

  const tokenHash =
    hashToken(refreshToken);

  const result =
    await pool.query(
      `
      SELECT *
      FROM refresh_tokens
      WHERE user_id = $1
      AND token_hash = $2
      AND revoked_at IS NULL
      AND expires_at > NOW()
      `,
      [
        decoded.id,
        tokenHash
      ]
    );

  if (result.rows.length === 0) {
    throw new Error("INVALID_REFRESH_TOKEN");
  }

  const accessToken =
    generateAccessToken({
      id: decoded.id,
      role: decoded.role
    });

  return accessToken;
};