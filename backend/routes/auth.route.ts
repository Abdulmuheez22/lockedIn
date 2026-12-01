import { Router } from "express";
import {
  signUp,
  otpVerification,
  signIn,
  resendOtp,
  forgetPassword1,
  forgetPassword2,
  resetPassword,
  refreshToken,
  signOut,
} from "../controllers/auth.controller.js";
import { verifyJWT } from "../middleware/verifyJWT.middleware.js";


const auth = Router();

auth.use((req, res, next) => {
  const startedAt = Date.now();

  res.on("finish", () => {
    console.info(
      `[auth] ${req.method} ${req.path} -> ${res.statusCode} (${Date.now() - startedAt}ms)`,
    );
  });

  next();
});

auth.post("/signUp", signUp);

auth.post("/otpVerification", otpVerification);

auth.post("/signIn", signIn);

auth.post("/resendOtp", resendOtp);

auth.post("/forgetPassword1", forgetPassword1);

auth.post("/forgetPassword2", forgetPassword2);

auth.post("/resetPassword", resetPassword);

auth.post("/refreshToken", refreshToken);

auth.post("/signOut", verifyJWT, signOut);

export default auth;
