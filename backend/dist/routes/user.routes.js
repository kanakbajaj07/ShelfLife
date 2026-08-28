"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = __importDefault(require("../controllers/user.controller"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const authorize_middleware_1 = require("../middlewares/authorize.middleware");
const router = (0, express_1.Router)();
// Get logged-in user
router.get("/me", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)([
    "Owner",
    "Manager",
    "Employee"
]), user_controller_1.default.getCurrentUser);
// Sync Firebase user with PostgreSQL
router.post("/sync", auth_middleware_1.verifyFirebaseToken, user_controller_1.default.syncUser);
exports.default = router;
