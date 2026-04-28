import express from "express";
import {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/category.controller.js";
import { protect, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

router
  .route("/")
  .get(getCategories)
  .post(protect, authorize("ADMIN"), createCategory);

router
  .route("/:id")
  .get(getCategory)
  .put(protect, authorize("ADMIN"), updateCategory)
  .delete(protect, authorize("ADMIN"), deleteCategory);

export default router;
