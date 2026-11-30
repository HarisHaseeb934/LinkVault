import express from "express";
import * as linkController from "../controllers/linkContoller.js";

const router = express.Router();

router.route("/api/links").post(linkController.createLinks).get(linkController.getLinks);
router.route("/api/links/:id").put(linkController.editLinks).delete(linkController.deleteLinks);
router.route('/api/links/stats').get(linkController.getLinksStats);

export default router;
