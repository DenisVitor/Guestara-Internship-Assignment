import express from "express";
import { ItemsController } from "../controllers/items.controller.js";
import { validate } from "../middlewares/validation.middleware.js";

const router = express.Router();

router.get("/:id/price", validate.priceQuery, ItemsController.getItemPrice);
router.get("/", validate.listQuery, ItemsController.listItems);
router.get("/:id", ItemsController.getItem);

export default router;
