import type { CookieOptions } from "express";

const isProd = process.env.NODE_ENV === "production";
const sameSite = isProd ? "none" : "lax";

export const accessTokenCookies: CookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite,
  maxAge: 15 * 60 * 1000,
  path: "/",
};

export const refreshTokenCookies: CookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite,
  maxAge: 14 * 24 * 60 * 60 * 1000,
  path: "/api/auth/refreshToken",
};

export const clearAccessCookie: CookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite,
  path: "/",
};

export const clearRefreshCookie: CookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite,
  path: "/api/auth/refreshToken",
};