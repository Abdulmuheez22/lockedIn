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

export const verifyAccessToken = (token: string) => {
  return jwt.verify(token, env.accessTokenSecret as string);
};