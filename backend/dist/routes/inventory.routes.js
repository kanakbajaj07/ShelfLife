"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const inventory_controller_1 = __importDefault(require("../controllers/inventory.controller"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const authorize_middleware_1 = require("../middlewares/authorize.middleware");
const router = (0, express_1.Router)();
router.post("/", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["OWNER", "MANAGER"]), inventory_controller_1.default.createBatch);
router.get("/", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["OWNER", "MANAGER", "EMPLOYEE"]), inventory_controller_1.default.getAllBatches);
router.get("/expiring-soon", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["OWNER", "MANAGER", "EMPLOYEE"]), inventory_controller_1.default.getExpiringSoon);
router.get("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["OWNER", "MANAGER", "EMPLOYEE"]), inventory_controller_1.default.getBatchById);
router.put("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["OWNER", "MANAGER"]), inventory_controller_1.default.updateBatch);
router.patch("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["OWNER", "MANAGER"]), inventory_controller_1.default.updateBatch);
router.delete("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["OWNER"]), inventory_controller_1.default.deleteBatch);
exports.default = router;
