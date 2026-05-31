import express from "express";
import {
  register,
  login,
  getMe,
  logout,
  updateDetails,
  updatePassword,
  getUsers,
  getUser,
  verifyUser,
  getDashboardStats,
} from "../controllers/auth.controller.js";
import { protect, authorize } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/upload.middleware.js";

const router = express.Router();

router.post(
  "/register",
  upload.fields([
    { name: "identity_card", maxCount: 1 },
    { name: "business_license", maxCount: 1 },
  ]),
  register
);

router.post("/login", login);
router.get("/me", protect, getMe);
router.get("/logout", logout);
router.put("/updatedetails", protect, updateDetails);
router.put("/updatepassword", protect, updatePassword);
router.get("/users", protect, authorize("ADMIN"), getUsers);
router.get("/users/:id", protect, getUser);
router.put("/verify/:id", protect, authorize("ADMIN"), verifyUser);
router.get("/dashboard-stats", protect, authorize("ADMIN"), getDashboardStats);

export default router;
