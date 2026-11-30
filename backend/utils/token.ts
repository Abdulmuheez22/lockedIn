import env from "../config/env.js";
import jwt from "jsonwebtoken";





export const signAccessJWT = (userId: string) => {
  return jwt.sign(
    { userId },
    env.accessTokenSecret as string,
    { expiresIn: "15m" }
  );
};


export const signRefreshJWT = (userId: string) => {
  return jwt.sign(
    { userId },
    env.refreshTokenSecret as string,
    { expiresIn: "14d" }
  );
};

export const verifyAccessToken = (token: string): string => {
  const decoded = jwt.verify(token, env.accessTokenSecret as string);

  if (typeof decoded === "string") {
    throw new jwt.JsonWebTokenError("invalid token payload");
  }

  if (typeof decoded.userId !== "string") {
    throw new jwt.JsonWebTokenError("invalid token payload");
  }

  return decoded.userId;
};



export const verifyRefreshToken = (token: string): string => {
  const decoded = jwt.verify(token, env.refreshTokenSecret as string);

  if (typeof decoded === "string") {
    throw new jwt.JsonWebTokenError("invalid token payload");
  }

  if (typeof decoded.userId !== "string") {
    throw new jwt.JsonWebTokenError("invalid token payload");
  }

  return decoded.userId;
};