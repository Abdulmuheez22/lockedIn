import { Router } from "express";
import {
  createTutorial,
  deleteTutorial,
  fetchTutorials,
  updateTutorial,
} from "../controllers/tutorial.controller.js";
import { requireAdmin } from "../middleware/requireAdmin.middleware.js";
import { verifyJWT } from "../middleware/verifyJWT.middleware.js";

const tutorialRouter = Router();

tutorialRouter.get("/fetchTutorial", verifyJWT, fetchTutorials);

tutorialRouter.post("/createTutorial", verifyJWT, requireAdmin, createTutorial);

tutorialRouter.patch("/updateTutorial/:id", verifyJWT, requireAdmin, updateTutorial);

tutorialRouter.delete("/deleteTutorial/:id", verifyJWT, requireAdmin, deleteTutorial);

export default tutorialRouter;
