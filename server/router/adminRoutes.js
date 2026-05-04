import express from "express";
import {getAllUsers,deleteUser,dashboardStats} from "../controllers/adminController.js"
import { isAuthenticated, authorizedRoles } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/getAllUsers", isAuthenticated, authorizedRoles("Admin"), getAllUsers); //Dashboard

router.delete("/delete/:id", isAuthenticated, authorizedRoles("Admin"),deleteUser)

router.get("/fetch/dashboard-stats", isAuthenticated, authorizedRoles("Admin"),dashboardStats);

export default router;
