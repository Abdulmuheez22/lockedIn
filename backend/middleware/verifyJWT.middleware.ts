import { verifyAccessToken } from "../utils/token.js";
import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export const verifyJWT = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const accessToken = req.cookies.accessToken;

  if (!accessToken) {
    return res.status(401).json({
      code: "ACCESS_TOKEN_MISSING",
      message: "Access token not found",
    });
  }

  try {
    const decodedPayload = verifyAccessToken(accessToken);

    req.userId = decodedPayload;
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ code: "TOKEN_EXPIRED" });
    }

    if (err instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ code: "INVALID_TOKEN" });
    }

    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }

  next();
};
