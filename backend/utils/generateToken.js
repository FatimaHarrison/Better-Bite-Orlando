import jwt from "jsonwebtoken";
import { getAuthCookieOptions } from "./authCookieOptions.js";

export const generateToken = (
  userId,
  res,
  { setCookie = true } = {}
) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  const expiresIn = process.env.JWT_EXPIRES_IN || "7d";

  const token = jwt.sign(
    { id: userId },
    secret,
    { expiresIn }
  );

  // Only create an authentication cookie for web clients
  if (setCookie) {
    res.cookie("bbo_auth", token, {
      ...getAuthCookieOptions(),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  }

  return token;
};