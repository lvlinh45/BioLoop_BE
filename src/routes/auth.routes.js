import express from "express";
import {
  register,
  login,
  getMe,
  logout,
  updateDetails,
  updatePassword,
  getUsers,
  verifyUser,
} from "../controllers/auth.controller.js";
import { protect, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getMe);
router.get("/logout", logout);
router.put("/updatedetails", protect, updateDetails);
router.put("/updatepassword", protect, updatePassword);
router.get("/users", protect, authorize("ADMIN"), getUsers);
router.put("/verify/:id", protect, authorize("ADMIN"), verifyUser);

export default router;
