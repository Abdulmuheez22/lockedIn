import { Router } from "express";
import {
  fetchDpfAnalyticsHandler,
  fetchAllDpfAnalyticsHandler,
  fetchAdminMembersHandler,
  deleteAdminMemberHandler,
  fetchLeaderboardHandler,
  dpfRegistrationHandler,
  fetchTodayDpfStatusHandler,
} from "../controllers/dpf.controller.js";
import { verifyJWT } from "../middleware/verifyJWT.middleware.js";
import { requireAdmin } from "../middleware/requireAdmin.middleware.js";

const dpfRouter = Router();


dpfRouter.get("/analytics", verifyJWT, fetchDpfAnalyticsHandler);

dpfRouter.get("/fetchLeaderboard", verifyJWT, fetchLeaderboardHandler);

dpfRouter.get("/admin/analytics",verifyJWT,requireAdmin,fetchAllDpfAnalyticsHandler);

dpfRouter.get("/admin/members", verifyJWT, requireAdmin, fetchAdminMembersHandler);

dpfRouter.delete(
  "/admin/members/:id",
  verifyJWT,
  requireAdmin,
  deleteAdminMemberHandler,
);

dpfRouter.get("/today", verifyJWT,  fetchTodayDpfStatusHandler);

dpfRouter.post("/reg", verifyJWT, dpfRegistrationHandler);

export default dpfRouter;