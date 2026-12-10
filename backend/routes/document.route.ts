import router from "express";
// import { verifyJWT } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/upload.js";
import {
  deleteMaterial,
  fetchMaterials,
  uploadDocument,
} from "../controllers/document.controller.js";
import { errorHandler } from "../middleware/multerErrorHandler.js";
import { verifyJWT } from "../middleware/verifyJWT.middleware.js";

const documentRouter = router.Router();

documentRouter.get('/materials', verifyJWT, fetchMaterials);
documentRouter.delete('/materials/:id', verifyJWT, deleteMaterial);
documentRouter.post( '/uploadFile', upload.single('file'), verifyJWT, uploadDocument, errorHandler);

export default documentRouter;