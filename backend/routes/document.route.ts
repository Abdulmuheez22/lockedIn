import router from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/upload.js";
import {
  fetchMaterials,
  uploadDocument,
} from "../controllers/document.controller.js";
import { errorHandler } from "../middleware/multerErrorHandler.js";

const documentRouter = router.Router();

documentRouter.get('/materials', verifyJWT, fetchMaterials);
documentRouter.post(
  '/uploadFile',
  verifyJWT,
  upload.single('file'),
  uploadDocument,
  errorHandler,
);

export default documentRouter;